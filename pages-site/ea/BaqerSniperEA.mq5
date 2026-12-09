//+------------------------------------------------------------------+
//| Baqer Sniper EA - free link between the Baqer Sniper app and MT5 |
//| No subscription, no password: runs in your own MT5 terminal.     |
//| 1) Tools > Options > Expert Advisors: tick "Allow WebRequest"    |
//|    and add  https://baqersniper.pages.dev                        |
//| 2) Paste your personal token (app > Link account) in "Token".    |
//| 3) Attach the EA to any chart and enable Algo Trading.           |
//+------------------------------------------------------------------+
#property copyright "Baqer Sniper"
#property version   "1.00"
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

int OnInit()
{
   if(StringLen(Token) < 20) { Alert("Baqer Sniper: paste your token from the app (Link account)."); return(INIT_PARAMETERS_INCORRECT); }
   trade.SetExpertMagicNumber(Magic);
   trade.SetDeviationInPoints(30);
   EventSetTimer(MathMax(2, PollSeconds));
   Poll();
   return(INIT_SUCCEEDED);
}
void OnDeinit(const int reason) { EventKillTimer(); Comment(""); }
void OnTimer() { CloseOld(); Poll(); }
// Safety: if the app stops (phone off, browser closed) no trade of this EA stays open longer than MaxHoldSec
void CloseOld()
{
   if(MaxHoldSec <= 0) return;
   for(int i = PositionsTotal() - 1; i >= 0; i--)
   {
      ulong t = PositionGetTicket(i); if(t == 0) continue;
      if(PositionGetInteger(POSITION_MAGIC) != Magic) continue;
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
      + "&pos=" + IntegerToString(MyPositions());
   string body;
   if(!Http(url, body)) { Show("Not connected: " + body); return; }
   string lines[]; int n = StringSplit(body, '\n', lines);
   if(n < 1) return;
   string head = lines[0]; StringTrimRight(head); StringTrimLeft(head);
   if(head == "PAUSED") { Show("Subscription inactive - renew in the app"); return; }
   if(head != "OK") { Show("Server: " + head); return; }
   Show("Connected - waiting for signals");
   for(int i = 1; i < n; i++) { string l = lines[i]; StringTrimRight(l); if(StringLen(l) > 5) Execute(l); }
}

void Show(string s) { if(s != lastStatus) { lastStatus = s; Comment("Baqer Sniper EA\n", s); Print("Baqer Sniper: ", s); } }

double LotsFor(string sym, double entry, double sl, double riskPct)
{
   double bal = AccountInfoDouble(ACCOUNT_BALANCE);
   double risk = bal * MathMin(riskPct, MaxRiskPct) / 100.0;
   double tv = SymbolInfoDouble(sym, SYMBOL_TRADE_TICK_VALUE), ts = SymbolInfoDouble(sym, SYMBOL_TRADE_TICK_SIZE);
   double dist = MathAbs(entry - sl);
   if(tv <= 0 || ts <= 0 || dist <= 0) return 0;
   double lots = risk / (dist / ts * tv);
   double step = SymbolInfoDouble(sym, SYMBOL_VOLUME_STEP), mn = SymbolInfoDouble(sym, SYMBOL_VOLUME_MIN), mx = SymbolInfoDouble(sym, SYMBOL_VOLUME_MAX);
   if(step <= 0) step = 0.01;
   lots = MathFloor(lots / step) * step;
   if(lots < mn) lots = mn;   // smallest size the broker allows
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
   Report(id + "-x", ok, 0, px, n > 0 ? "closed " + IntegerToString(n) : "nothing to close (stop/target already hit)");
}

// Lot size for a notional amount in USD (all symbols are XXXUSD)
double LotsForUsd(string sym, double price, double usd)
{
   double cs = SymbolInfoDouble(sym, SYMBOL_TRADE_CONTRACT_SIZE);
   if(cs <= 0 || price <= 0) return 0;
   double lots = usd / (price * cs);
   double step = SymbolInfoDouble(sym, SYMBOL_VOLUME_STEP), mn = SymbolInfoDouble(sym, SYMBOL_VOLUME_MIN), mx = SymbolInfoDouble(sym, SYMBOL_VOLUME_MAX);
   if(step <= 0) step = 0.01;
   lots = MathFloor(lots / step) * step;
   if(lots < mn) lots = mn;
   if(lots > mx) lots = mx;
   return NormalizeDouble(lots, 2);
}

// line: id;symbol;side;risk;sl;tp[;usd]     side = BUY | SELL | CLOSE
// the broker's name for a symbol: XAUUSD, XAUUSD.raw, XAUUSDm, GOLD ...
string FindSymbol(string base)
{
   string alias = base == "XAUUSD" ? "GOLD" : base == "XAGUSD" ? "SILVER" : "";
   string best = ""; int n = SymbolsTotal(false);
   for(int i = 0; i < n; i++)
   {
      string s = SymbolName(i, false), u = s; StringToUpper(u);
      if(u == base || (alias != "" && u == alias)) return s;
      if((StringFind(u, base) == 0 || (alias != "" && StringFind(u, alias) == 0)) && StringLen(u) <= StringLen(base) + 5)
         if(best == "" || StringLen(s) < StringLen(best)) best = s;
   }
   return best;
}

void Execute(string line)
{
   string f[]; int nf = StringSplit(line, ';', f); if(nf < 6) return;
   string id = f[0], sym = f[1] + SymbolSuffix, side = f[2];
   if(side == "CLOSE") { CloseRef(id, sym); return; }
   double risk = StringToDouble(f[3]), sl = StringToDouble(f[4]), tp = StringToDouble(f[5]);
   double usd = nf > 6 ? StringToDouble(f[6]) : 0;
   if(!SymbolSelect(sym, true)) sym = FindSymbol(f[1]);
   if(sym == "" || !SymbolSelect(sym, true)) { Report(id, false, 0, 0, "symbol " + f[1] + " not found - set SymbolSuffix"); return; }
   int digits = (int)SymbolInfoInteger(sym, SYMBOL_DIGITS);
   sl = NormalizeDouble(sl, digits); tp = NormalizeDouble(tp, digits);
   double price = side == "BUY" ? SymbolInfoDouble(sym, SYMBOL_ASK) : SymbolInfoDouble(sym, SYMBOL_BID);
   if((side == "BUY" && (sl >= price || tp <= price)) || (side == "SELL" && (sl <= price || tp >= price))) { Report(id, false, 0, price, "price already past stop/target"); return; }
   double lots = usd > 0 ? LotsForUsd(sym, price, usd) : LotsFor(sym, price, sl, risk);
   if(lots <= 0) { Report(id, false, 0, price, "lot size error"); return; }
   bool ok = side == "BUY" ? trade.Buy(lots, sym, 0, sl, tp, "BaqerSniper " + id) : trade.Sell(lots, sym, 0, sl, tp, "BaqerSniper " + id);
   Report(id, ok, trade.ResultOrder(), trade.ResultPrice(), ok ? DoubleToString(lots, 2) + " lots" : trade.ResultRetcodeDescription());
}
//+------------------------------------------------------------------+
