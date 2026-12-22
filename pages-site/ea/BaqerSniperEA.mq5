//+------------------------------------------------------------------+
//| Baqer Sniper EA - free link between the Baqer Sniper app and MT5 |
//| No subscription, no password: runs in your own MT5 terminal.     |
//| 1) Tools > Options > Expert Advisors: tick "Allow WebRequest"    |
//|    and add  https://baqersniper.pages.dev                        |
//| 2) Paste your personal token (app > Link account) in "Token".    |
//| 3) Attach the EA to any chart and enable Algo Trading.           |
//| v2: auto-trading of every app trade (demo accounts): limit       |
//|     orders, stop moves and closes come from the app.             |
//+------------------------------------------------------------------+
#property copyright "Baqer Sniper"
#property version   "2.20"
#property strict
#include <Trade/Trade.mqh>

input string Token         = "";                               // Personal token from the app
input string ServerUrl     = "https://baqersniper.pages.dev";  // App address
input string SymbolSuffix  = "";                               // Broker suffix, e.g. ".m" or "pro"
input double MaxRiskPct    = 2.0;                              // Never risk more than this % per trade
input int    PollSeconds   = 2;                                // How often to ask the app for orders
input long   Magic         = 770077;                           // Magic number of the EA's trades
input int    MaxHoldSec    = 0;                                // Close any EA trade older than this (seconds robot safety; 0 = off)

CTrade trade;
string lastStatus = "";
// Gold straddle (Buy Stop + Sell Stop), started and stopped from the app; kept across EA restarts
bool   sOn = false; string sSym = ""; double sDist = 0.5, sSl = 1, sTp = 8, sLots = 0.01, sMs = 0.05;
long   sPosId = 0; datetime sPlaced = 0, sClosed = 0; int pollTick = 0;
const string SCMT = "BaqerStrad";

int OnInit()
{
   if(StringLen(Token) < 20) { Alert("Baqer Sniper: paste your token from the app (Link account)."); return(INIT_PARAMETERS_INCORRECT); }
   trade.SetExpertMagicNumber(Magic);
   trade.SetDeviationInPoints(30);
   EventSetMillisecondTimer(250);
   StradLoad();
   Poll();
   return(INIT_SUCCEEDED);
}
void OnDeinit(const int reason) { EventKillTimer(); Comment(""); }
void OnTimer()
{
   StradTick();
   if(++pollTick >= MathMax(2, PollSeconds) * 4) { pollTick = 0; CloseOld(); Poll(); }
}

// ---------- straddle ----------
void StradSave()
{
   GlobalVariableSet("BqS_on", sOn ? 1 : 0); GlobalVariableSet("BqS_d", sDist); GlobalVariableSet("BqS_sl", sSl);
   GlobalVariableSet("BqS_tp", sTp); GlobalVariableSet("BqS_l", sLots); GlobalVariableSet("BqS_ms", sMs);
}
void StradLoad()
{
   if(!GlobalVariableCheck("BqS_on") || GlobalVariableGet("BqS_on") < 0.5) return;
   sDist = GlobalVariableGet("BqS_d"); sSl = GlobalVariableGet("BqS_sl"); sTp = GlobalVariableGet("BqS_tp");
   sLots = GlobalVariableGet("BqS_l"); sMs = GlobalVariableGet("BqS_ms");
   sSym = "XAUUSD" + SymbolSuffix; if(!SymbolSelect(sSym, true)) sSym = FindSymbol("XAUUSD");
   sOn = sSym != "" && SymbolSelect(sSym, true);
}
bool IsStrad() { return OrderGetInteger(ORDER_MAGIC) == Magic && OrderGetString(ORDER_COMMENT) == SCMT; }
void StradDeletePending()
{
   for(int i = OrdersTotal() - 1; i >= 0; i--) { ulong t = OrderGetTicket(i); if(t > 0 && IsStrad()) trade.OrderDelete(t); }
}
double Rnd(string sym, double p) { double ts = SymbolInfoDouble(sym, SYMBOL_TRADE_TICK_SIZE); if(ts <= 0) ts = SymbolInfoDouble(sym, SYMBOL_POINT); return NormalizeDouble(MathRound(p / ts) * ts, (int)SymbolInfoInteger(sym, SYMBOL_DIGITS)); }
// a straddle trade closed: report its real result (profit + commission + swap) to the app
void StradReportClosed(long posId)
{
   if(!HistorySelectByPosition(posId)) return;
   double pnl = 0, px = 0, vol = 0; string side = "";
   for(int i = 0; i < HistoryDealsTotal(); i++)
   {
      ulong d = HistoryDealGetTicket(i); if(d == 0) continue;
      pnl += HistoryDealGetDouble(d, DEAL_PROFIT) + HistoryDealGetDouble(d, DEAL_COMMISSION) + HistoryDealGetDouble(d, DEAL_SWAP);
      long en = HistoryDealGetInteger(d, DEAL_ENTRY);
      if(en == DEAL_ENTRY_IN) { side = HistoryDealGetInteger(d, DEAL_TYPE) == DEAL_TYPE_BUY ? "BUY" : "SELL"; vol = HistoryDealGetDouble(d, DEAL_VOLUME); }
      else px = HistoryDealGetDouble(d, DEAL_PRICE);
   }
   Report("SP" + IntegerToString(posId), true, (ulong)posId, px, "strad " + side + " " + DoubleToString(vol, 2) + " profit " + DoubleToString(pnl, 2));
}
void StradTick()
{
   // position still open?
   long pid = 0;
   for(int i = PositionsTotal() - 1; i >= 0; i--)
   {
      ulong t = PositionGetTicket(i); if(t == 0) continue;
      if(PositionGetInteger(POSITION_MAGIC) == Magic && PositionGetString(POSITION_COMMENT) == SCMT) pid = PositionGetInteger(POSITION_IDENTIFIER);
   }
   if(pid != 0) { if(sPosId != pid) { sPosId = pid; StradDeletePending(); Show("Straddle: trade open"); } return; }   // one side filled: cancel the other (OCO)
   if(sPosId != 0) { StradReportClosed(sPosId); sPosId = 0; sClosed = TimeCurrent(); }
   if(!sOn) return;
   int n = 0;
   for(int i = OrdersTotal() - 1; i >= 0; i--) { ulong t = OrderGetTicket(i); if(t > 0 && IsStrad()) n++; }
   if(n == 2 && TimeCurrent() - sPlaced < 3600) { if(StringFind(lastStatus, "Straddle ON") != 0) Show("Straddle ON: waiting for price to touch Buy Stop / Sell Stop"); return; }
   if(n > 0) { StradDeletePending(); return; }                 // expired or half-placed: start again
   if(TimeCurrent() - sClosed < 60) { Show("Straddle: trade closed, new Buy Stop / Sell Stop in " + IntegerToString(60 - (int)(TimeCurrent() - sClosed)) + " s"); return; }
   double ask = SymbolInfoDouble(sSym, SYMBOL_ASK), bid = SymbolInfoDouble(sSym, SYMBOL_BID);
   if(ask <= 0 || bid <= 0) return;
   if(sMs > 0 && ask - bid > sMs) { Show("Straddle: waiting, spread " + DoubleToString(ask - bid, 2) + " > " + DoubleToString(sMs, 2)); return; }
   double minD = SymbolInfoInteger(sSym, SYMBOL_TRADE_STOPS_LEVEL) * SymbolInfoDouble(sSym, SYMBOL_POINT);
   double d = MathMax(sDist, minD), sl = MathMax(sSl, minD), tp = MathMax(sTp, minD);
   double bp = Rnd(sSym, ask + d), sp = Rnd(sSym, bid - d);
   trade.SetTypeFillingBySymbol(sSym);
   ENUM_ORDER_TYPE_TIME tt = ((SymbolInfoInteger(sSym, SYMBOL_EXPIRATION_MODE) & SYMBOL_EXPIRATION_GTC) != 0) ? ORDER_TIME_GTC : ORDER_TIME_DAY;
   bool a = trade.BuyStop(sLots, bp, sSym, Rnd(sSym, bp - sl), Rnd(sSym, bp + tp), tt, 0, SCMT);
   string ea = a ? "" : IntegerToString(trade.ResultRetcode()) + " " + trade.ResultRetcodeDescription();
   bool b = trade.SellStop(sLots, sp, sSym, Rnd(sSym, sp + sl), Rnd(sSym, sp - tp), tt, 0, SCMT);
   if(ea == "" && !b) ea = IntegerToString(trade.ResultRetcode()) + " " + trade.ResultRetcodeDescription();
   if(a && b) { sPlaced = TimeCurrent(); Show("Straddle ON: Buy Stop " + DoubleToString(bp, 2) + " / Sell Stop " + DoubleToString(sp, 2)); }
   else { Show("Straddle: order error " + ea); StradDeletePending(); }
}
void StradCmd(string id, string sym, string side, string &f[], int nf)
{
   if(side == "STRADOFF") { sOn = false; StradSave(); StradDeletePending(); Report(id, true, 0, 0, "strad off"); Show("Straddle OFF"); return; }
   if(!SymbolSelect(sym, true)) sym = FindSymbol(f[1]);
   if(sym == "" || !SymbolSelect(sym, true)) { Report(id, false, 0, 0, "symbol " + f[1] + " not found - set SymbolSuffix"); return; }
   double step = SymbolInfoDouble(sym, SYMBOL_VOLUME_STEP), mn = SymbolInfoDouble(sym, SYMBOL_VOLUME_MIN); if(step <= 0) step = 0.01;
   sSym = sym; sDist = StringToDouble(f[3]); sSl = StringToDouble(f[4]); sTp = StringToDouble(f[5]);
   sLots = NormalizeDouble(MathMax(mn, MathFloor((nf > 6 ? StringToDouble(f[6]) : 1) / 100.0 / step) * step), 2);
   sMs = nf > 7 ? StringToDouble(f[7]) : 0;
   StradDeletePending(); sOn = true; StradSave();
   Report(id, true, 0, SymbolInfoDouble(sym, SYMBOL_BID), "strad on " + sym + " " + DoubleToString(sLots, 2) + " lots");
}
// Safety: if the app stops (phone off, browser closed) no trade of this EA stays open longer than MaxHoldSec
void CloseOld()
{
   if(MaxHoldSec <= 0) return;
   for(int i = PositionsTotal() - 1; i >= 0; i--)
   {
      ulong t = PositionGetTicket(i); if(t == 0) continue;
      if(PositionGetInteger(POSITION_MAGIC) != Magic || PositionGetString(POSITION_COMMENT) == SCMT) continue;
      if((long)TimeCurrent() - (long)PositionGetInteger(POSITION_TIME) > MaxHoldSec)
      { if(trade.PositionClose(t)) Print("Baqer Sniper: closed ticket ", t, " after ", MaxHoldSec, " s (safety)"); }
   }
}

string Enc(string s)
{
   string out = ""; uchar b[]; StringToCharArray(s, b, 0, WHOLE_ARRAY, CP_UTF8);
   for(int i = 0; i < ArraySize(b) - 1; i++)
   {
      uchar c = b[i];
      if((c >= '0' && c <= '9') || (c >= 'A' && c <= 'Z') || (c >= 'a' && c <= 'z') || c == '-' || c == '_' || c == '.' || c == '~') out += CharToString(c);
      else out += StringFormat("%%%02X", c);
   }
   return out;
}

bool Http(string url, string &body)
{
   char data[], result[]; string headers;
   ResetLastError();
   int code = WebRequest("GET", url, "", 8000, data, result, headers);
   if(code == -1) { body = "WebRequest error " + IntegerToString(GetLastError()) + " (allow the URL in Options > Expert Advisors)"; return false; }
   body = CharArrayToString(result, 0, WHOLE_ARRAY, CP_UTF8);
   return code == 200;
}

int MyPositions()
{
   int n = 0;
   for(int i = PositionsTotal() - 1; i >= 0; i--) if(PositionGetTicket(i) > 0 && PositionGetInteger(POSITION_MAGIC) == Magic) n++;
   return n;
}

void Poll()
{
   string url = ServerUrl + "/api/ea/poll?token=" + Enc(Token)
      + "&bal=" + DoubleToString(AccountInfoDouble(ACCOUNT_BALANCE), 2)
      + "&eq="  + DoubleToString(AccountInfoDouble(ACCOUNT_EQUITY), 2)
      + "&cur=" + Enc(AccountInfoString(ACCOUNT_CURRENCY))
      + "&login=" + IntegerToString(AccountInfoInteger(ACCOUNT_LOGIN))
      + "&srv=" + Enc(AccountInfoString(ACCOUNT_SERVER))
      + "&pos=" + IntegerToString(MyPositions())
      + "&st=" + Enc(StringSubstr(lastStatus, 0, 90))
      + "&v=2";
   string body;
   if(!Http(url, body)) { Show("Not connected: " + body); return; }
   string lines[]; int n = StringSplit(body, '\n', lines);
   if(n < 1) return;
   string head = lines[0]; StringTrimRight(head); StringTrimLeft(head);
   if(head == "PAUSED") { Show("Subscription inactive - renew in the app"); return; }
   if(head != "OK") { Show("Server: " + head); return; }
   if(!sOn) Show("Connected - waiting for signals");
   for(int i = 1; i < n; i++) { string l = lines[i]; StringTrimRight(l); if(StringLen(l) > 5) Execute(l); }
}

void Show(string s) { if(s != lastStatus) { lastStatus = s; Comment("Baqer Sniper EA\n", s); Print("Baqer Sniper: ", s); } }

double LotsFor(string sym, double entry, double sl, double riskPct)
{
   double bal = AccountInfoDouble(ACCOUNT_BALANCE);
   double risk = bal * MathMin(riskPct, MaxRiskPct) / 100.0;
   double tv = SymbolInfoDouble(sym, SYMBOL_TRADE_TICK_VALUE), ts = SymbolInfoDouble(sym, SYMBOL_TRADE_TICK_SIZE);
   double dist = MathAbs(entry - sl);
   if(dist <= 0) return 0;
   // loss for 1 lot, both ways, and the larger one wins: a wrong tick value from the broker must never make the lot bigger
   // (known lowest contract sizes: gold 100 oz, silver 5000 oz, forex 100000)
   string nm = sym; StringToUpper(nm);
   double floorCs = StringFind(nm, "XAU") == 0 ? 100 : StringFind(nm, "XAG") == 0 ? 5000 : (StringFind(nm, "EURUSD") == 0 || StringFind(nm, "GBPUSD") == 0 || StringFind(nm, "AUDUSD") == 0 || StringFind(nm, "NZDUSD") == 0) ? 100000 : 0;
   double cs = MathMax(SymbolInfoDouble(sym, SYMBOL_TRADE_CONTRACT_SIZE), floorCs);
   double byTick = (tv > 0 && ts > 0) ? dist / ts * tv : 0;
   double bySize = (SymbolInfoString(sym, SYMBOL_CURRENCY_PROFIT) == "USD" && cs > 0) ? dist * cs : 0;
   double perLot = MathMax(byTick, bySize);
   if(perLot <= 0) return 0;
   double lots = risk * 0.95 / perLot;
   double step = SymbolInfoDouble(sym, SYMBOL_VOLUME_STEP), mn = SymbolInfoDouble(sym, SYMBOL_VOLUME_MIN), mx = SymbolInfoDouble(sym, SYMBOL_VOLUME_MAX);
   if(step <= 0) step = 0.01;
   lots = MathFloor(lots / step) * step;
   if(lots < mn - 1e-9) return 0;   // even the smallest lot would lose more than the risk: no trade (never rounded up)
   if(lots > mx) lots = mx;
   return NormalizeDouble(lots, 2);
}

void Report(string id, bool ok, ulong ticket, double price, string msg)
{
   string body;
   Http(ServerUrl + "/api/ea/report?token=" + Enc(Token) + "&id=" + Enc(id) + "&ok=" + (ok ? "1" : "0")
        + "&ticket=" + IntegerToString((long)ticket) + "&price=" + DoubleToString(price, 5) + "&msg=" + Enc(msg), body);
}

// Close every position this EA opened for app order <id>
void CloseRef(string id, string sym)
{
   int n = 0; bool ok = true; double px = 0;
   for(int i = PositionsTotal() - 1; i >= 0; i--)
   {
      ulong t = PositionGetTicket(i); if(t == 0) continue;
      if(PositionGetInteger(POSITION_MAGIC) != Magic) continue;
      if(PositionGetString(POSITION_COMMENT) != "BaqerSniper " + id) continue;
      if(trade.PositionClose(t)) { n++; px = trade.ResultPrice(); } else ok = false;
   }
   for(int i = OrdersTotal() - 1; i >= 0; i--)
   {
      ulong t = OrderGetTicket(i); if(t == 0) continue;
      if(OrderGetInteger(ORDER_MAGIC) != Magic || OrderGetString(ORDER_COMMENT) != "BaqerSniper " + id) continue;
      if(trade.OrderDelete(t)) n++; else ok = false;
   }
   Report(id + "-x", ok, 0, px, n > 0 ? "closed " + IntegerToString(n) : "nothing to close (stop/target already hit)");
}

// Lot size for a notional amount in USD (all symbols are XXXUSD)
double LotsForUsd(string sym, double price, double usd)
{
   string nm = sym; StringToUpper(nm);
   double floorCs = StringFind(nm, "XAU") == 0 ? 100 : StringFind(nm, "XAG") == 0 ? 5000 : 0;   // a broker value under these is never trusted
   double cs = MathMax(SymbolInfoDouble(sym, SYMBOL_TRADE_CONTRACT_SIZE), floorCs);
   if(cs <= 0 || price <= 0) return 0;
   double lots = usd / (price * cs);
   double step = SymbolInfoDouble(sym, SYMBOL_VOLUME_STEP), mn = SymbolInfoDouble(sym, SYMBOL_VOLUME_MIN), mx = SymbolInfoDouble(sym, SYMBOL_VOLUME_MAX);
   if(step <= 0) step = 0.01;
   lots = MathFloor(lots / step) * step;
   if(lots < mn) lots = mn;
   if(lots > mx) lots = mx;
   return NormalizeDouble(lots, 2);
}

// Limit order (auto-trading): if the price is already past the limit, enter at market while stop and target are still valid
// the customer's own lot, to the symbol's step, inside its min/max (never above 50)
double FixedLot(string sym, double lot)
{
   double step = SymbolInfoDouble(sym, SYMBOL_VOLUME_STEP), mn = SymbolInfoDouble(sym, SYMBOL_VOLUME_MIN), mx = MathMin(SymbolInfoDouble(sym, SYMBOL_VOLUME_MAX), 50);
   if(step <= 0) step = 0.01;
   double v = MathFloor(lot / step + 1e-9) * step;
   if(v < mn - 1e-9) v = mn;
   if(mx > 0 && v > mx) v = mx;
   return NormalizeDouble(v, 2);
}
void PlaceLimit(string id, string sym, bool buy, double risk, double sl, double tp, double px, int expSec, double fixLot = 0)
{
   int digits = (int)SymbolInfoInteger(sym, SYMBOL_DIGITS);
   px = NormalizeDouble(px, digits);
   double ask = SymbolInfoDouble(sym, SYMBOL_ASK), bid = SymbolInfoDouble(sym, SYMBOL_BID);
   if(px <= 0 || ask <= 0) { Report(id, false, 0, 0, "no price"); return; }
   if((buy && (sl >= px || tp <= px)) || (!buy && (sl <= px || tp >= px))) { Report(id, false, 0, px, "bad stop/target"); return; }
   double lots = fixLot > 0 ? FixedLot(sym, fixLot) : LotsFor(sym, px, sl, risk);
   if(lots <= 0) { Report(id, false, 0, px, "lot size error"); return; }
   string cm = "BaqerSniper " + id; bool ok;
   double minD = SymbolInfoInteger(sym, SYMBOL_TRADE_STOPS_LEVEL) * SymbolInfoDouble(sym, SYMBOL_POINT);
   if((buy && px >= ask - minD) || (!buy && px <= bid + minD))
   {  // price already at or past the entry: market order, unless stop or target is already reached
      double p = buy ? ask : bid;
      if((buy && (sl >= p || tp <= p)) || (!buy && (sl <= p || tp >= p))) { Report(id, false, 0, p, "price already past stop/target"); return; }
      ok = buy ? trade.Buy(lots, sym, 0, sl, tp, cm) : trade.Sell(lots, sym, 0, sl, tp, cm);
      Report(id, ok, trade.ResultOrder(), trade.ResultPrice(), ok ? "market " + DoubleToString(lots, 2) + " lots" : trade.ResultRetcodeDescription());
      return;
   }
   long em = SymbolInfoInteger(sym, SYMBOL_EXPIRATION_MODE);
   ENUM_ORDER_TYPE_TIME tt = ORDER_TIME_GTC; datetime ex = 0;
   if(expSec > 0 && (em & SYMBOL_EXPIRATION_SPECIFIED) != 0) { tt = ORDER_TIME_SPECIFIED; ex = TimeCurrent() + expSec; }
   else if((em & SYMBOL_EXPIRATION_GTC) == 0) tt = ORDER_TIME_DAY;
   trade.SetTypeFillingBySymbol(sym);
   ok = buy ? trade.BuyLimit(lots, px, sym, sl, tp, tt, ex, cm) : trade.SellLimit(lots, px, sym, sl, tp, tt, ex, cm);
   Report(id, ok, trade.ResultOrder(), px, ok ? "limit " + DoubleToString(lots, 2) + " lots" : trade.ResultRetcodeDescription());
}

// Move stop/target of the position (or waiting limit order) of app order <id>
void ModifyRef(string id, double sl, double tp)
{
   string cm = "BaqerSniper " + id; int n = 0; bool ok = true;
   for(int i = PositionsTotal() - 1; i >= 0; i--)
   {
      ulong t = PositionGetTicket(i); if(t == 0) continue;
      if(PositionGetInteger(POSITION_MAGIC) != Magic || PositionGetString(POSITION_COMMENT) != cm) continue;
      string sym = PositionGetString(POSITION_SYMBOL); int dg = (int)SymbolInfoInteger(sym, SYMBOL_DIGITS);
      double s2 = NormalizeDouble(sl, dg), t2 = NormalizeDouble(tp, dg);
      if(MathAbs(PositionGetDouble(POSITION_SL) - s2) < SymbolInfoDouble(sym, SYMBOL_POINT) && MathAbs(PositionGetDouble(POSITION_TP) - t2) < SymbolInfoDouble(sym, SYMBOL_POINT)) { n++; continue; }
      if(trade.PositionModify(t, s2, t2)) n++; else ok = false;
   }
   for(int i = OrdersTotal() - 1; i >= 0; i--)
   {
      ulong t = OrderGetTicket(i); if(t == 0) continue;
      if(OrderGetInteger(ORDER_MAGIC) != Magic || OrderGetString(ORDER_COMMENT) != cm) continue;
      string sym = OrderGetString(ORDER_SYMBOL); int dg = (int)SymbolInfoInteger(sym, SYMBOL_DIGITS);
      if(trade.OrderModify(t, OrderGetDouble(ORDER_PRICE_OPEN), NormalizeDouble(sl, dg), NormalizeDouble(tp, dg), (ENUM_ORDER_TYPE_TIME)OrderGetInteger(ORDER_TYPE_TIME), (datetime)OrderGetInteger(ORDER_TIME_EXPIRATION))) n++; else ok = false;
   }
   if(n > 0 || !ok) Report(id + "-m", ok, 0, sl, ok ? "stop moved to " + DoubleToString(sl, 2) : trade.ResultRetcodeDescription());
}

// line: id;symbol;side;risk;sl;tp[;usd[;lot]]   limit: ...;price;expirySec[;lot]   (lot > 0: that exact lot)
// line: id;symbol;side;risk;sl;tp[;usd]     side = BUY | SELL | CLOSE | BUYL | SELLL (;price;expirySec) | MOD
// the broker's name for a symbol: XAUUSD, XAUUSD.raw, XAUUSDm, GOLD ...
string FindSymbol(string base)
{
   string list = base == "XAUUSD" ? "XAUUSD,GOLD" : base == "XAGUSD" ? "XAGUSD,SILVER"
               : base == "US30" ? "US30,DJ30,WS30,DJI30,DOW30,US30CASH" : base == "US500" ? "US500,SPX500,SP500,US500CASH,SPX"
               : base == "USTEC" ? "USTEC,NAS100,US100,NDX100,USTECH,NQ100,US100CASH" : base;
   string names[]; int na = StringSplit(list, ',', names);
   string best = ""; int n = SymbolsTotal(false);
   for(int k = 0; k < na; k++)
      for(int i = 0; i < n; i++)
      {
         string s = SymbolName(i, false), u = s; StringToUpper(u); StringReplace(u, ".", ""); StringReplace(u, "_", "");
         if(u == names[k]) return s;
         if(StringFind(u, names[k]) == 0 && StringLen(u) <= StringLen(names[k]) + 5)
            if(best == "" || StringLen(s) < StringLen(best)) best = s;
      }
   return best;
}

void Execute(string line)
{
   string f[]; int nf = StringSplit(line, ';', f); if(nf < 6) return;
   string id = f[0], sym = f[1] + SymbolSuffix, side = f[2];
   if(side == "CLOSE") { CloseRef(id, sym); return; }
   if(side == "MOD") { ModifyRef(id, StringToDouble(f[4]), StringToDouble(f[5])); return; }
   if(side == "STRAD" || side == "STRADOFF") { StradCmd(id, sym, side, f, nf); return; }
   double risk = StringToDouble(f[3]), sl = StringToDouble(f[4]), tp = StringToDouble(f[5]);
   double usd = nf > 6 ? StringToDouble(f[6]) : 0;
   if(!SymbolSelect(sym, true)) sym = FindSymbol(f[1]);
   if(sym == "" || !SymbolSelect(sym, true)) { Report(id, false, 0, 0, "symbol " + f[1] + " not found - set SymbolSuffix"); return; }
   int digits = (int)SymbolInfoInteger(sym, SYMBOL_DIGITS);
   sl = NormalizeDouble(sl, digits); tp = NormalizeDouble(tp, digits);
   if(side == "BUYL" || side == "SELLL") { PlaceLimit(id, sym, side == "BUYL", risk, sl, tp, nf > 6 ? StringToDouble(f[6]) : 0, nf > 7 ? (int)StringToInteger(f[7]) : 0, nf > 8 ? StringToDouble(f[8]) : 0); return; }
   if(side != "BUY" && side != "SELL") { Report(id, false, 0, 0, "unknown order " + side); return; }
   double price = side == "BUY" ? SymbolInfoDouble(sym, SYMBOL_ASK) : SymbolInfoDouble(sym, SYMBOL_BID);
   if((side == "BUY" && (sl >= price || tp <= price)) || (side == "SELL" && (sl <= price || tp >= price))) { Report(id, false, 0, price, "price already past stop/target"); return; }
   double fixLot = nf > 7 ? StringToDouble(f[7]) : 0;   // the lot the customer chose in the app: every trade on exactly this lot
   double lots = fixLot > 0 ? FixedLot(sym, fixLot) : usd > 0 ? LotsForUsd(sym, price, usd) : LotsFor(sym, price, sl, risk);
   if(lots <= 0) { Report(id, false, 0, price, "lot size error"); return; }
   bool ok = side == "BUY" ? trade.Buy(lots, sym, 0, sl, tp, "BaqerSniper " + id) : trade.Sell(lots, sym, 0, sl, tp, "BaqerSniper " + id);
   Report(id, ok, trade.ResultOrder(), trade.ResultPrice(), ok ? DoubleToString(lots, 2) + " lots" : trade.ResultRetcodeDescription());
}
//+------------------------------------------------------------------+
