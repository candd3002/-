//+------------------------------------------------------------------+
//| BaqerBreakout.mq5                                                |
//| One-hour channel breakout, fixed holding time.                   |
//| Tested on real 1-minute data with broker costs:                  |
//|   XAUUSD: channel 10 hours, hold 12 hours (no new entry Friday   |
//|           after 08:00 GMT)                                       |
//|   EURUSD: channel 20 hours, hold 48 hours                        |
//| Attach to ONE chart (any symbol, any timeframe). It trades both  |
//| symbols itself. Enable "Algo Trading".                           |
//+------------------------------------------------------------------+
#property copyright "Baqer"
#property version   "1.00"
#property strict
#include <Trade/Trade.mqh>

input string GoldSymbol   = "XAUUSD";  // gold symbol name at your broker ("" = off)
input double GoldLots     = 0.01;      // gold lot size
input int    GoldChannel  = 10;        // gold: breakout of the last N hourly bars
input int    GoldHold     = 12;        // gold: close after N hours
input string EurSymbol    = "EURUSD";  // euro symbol name at your broker ("" = off)
input double EurLots      = 0.03;      // euro lot size
input int    EurChannel   = 20;        // euro: breakout of the last N hourly bars
input int    EurHold      = 48;        // euro: close after N hours
input double SafetyStopPct= 3.0;       // emergency stop, % of price (not part of the strategy)
input long   Magic        = 770601;

CTrade trade;
datetime lastBar[2];

int OnInit()
{
   trade.SetExpertMagicNumber(Magic);
   trade.SetDeviationInPoints(50);
   if(GoldSymbol != "") SymbolSelect(GoldSymbol, true);
   if(EurSymbol  != "") SymbolSelect(EurSymbol,  true);
   // start with the next hourly bar: never enter on a breakout that closed before the EA was attached
   lastBar[0] = GoldSymbol != "" ? iTime(GoldSymbol, PERIOD_H1, 0) : 0;
   lastBar[1] = EurSymbol  != "" ? iTime(EurSymbol,  PERIOD_H1, 0) : 0;
   EventSetTimer(10);
   return(INIT_SUCCEEDED);
}
void OnDeinit(const int reason) { EventKillTimer(); Comment(""); }
void OnTick()  { Work(); }
void OnTimer() { Work(); }

// open position of this EA on sym; returns ticket or 0
ulong MyPosition(string sym)
{
   for(int i = PositionsTotal() - 1; i >= 0; i--)
   {
      ulong t = PositionGetTicket(i); if(t == 0) continue;
      if(PositionGetInteger(POSITION_MAGIC) != Magic) continue;
      if(PositionGetString(POSITION_SYMBOL) != sym) continue;
      return t;
   }
   return 0;
}

string Step(int k, string sym, double lots, int channel, int hold, bool fridayRule)
{
   if(sym == "") return "";
   // 1) time exit
   ulong t = MyPosition(sym);
   if(t > 0)
   {
      datetime opened = (datetime)PositionGetInteger(POSITION_TIME);
      long left = (long)opened + (long)hold * 3600 - (long)TimeCurrent();
      if(left <= 0) { trade.PositionClose(t); return sym + ": closed after " + IntegerToString(hold) + "h"; }
      double pr = PositionGetDouble(POSITION_PROFIT);
      return sym + ": open " + (PositionGetInteger(POSITION_TYPE) == POSITION_TYPE_BUY ? "BUY" : "SELL")
             + "  profit " + DoubleToString(pr, 2) + "  closes in " + IntegerToString((int)(left / 60)) + " min";
   }
   // 2) new hourly bar -> check the breakout of the bar that just closed
   datetime bt = iTime(sym, PERIOD_H1, 0);
   if(bt == 0) return sym + ": waiting for data";
   if(bt == lastBar[k]) return sym + ": waiting for a breakout";
   lastBar[k] = bt;
   double c1 = iClose(sym, PERIOD_H1, 1);
   int hiIdx = iHighest(sym, PERIOD_H1, MODE_HIGH, channel, 2);
   int loIdx = iLowest (sym, PERIOD_H1, MODE_LOW,  channel, 2);
   if(c1 <= 0 || hiIdx < 0 || loIdx < 0) return sym + ": not enough history";
   double hi = iHigh(sym, PERIOD_H1, hiIdx), lo = iLow(sym, PERIOD_H1, loIdx);
   int dir = c1 > hi ? 1 : (c1 < lo ? -1 : 0);
   if(dir == 0) return sym + ": no breakout";
   if(fridayRule)
   {
      MqlDateTime g; TimeGMT(g);
      if(g.day_of_week == 5 && g.hour >= 8) return sym + ": breakout skipped (Friday)";
   }
   double ask = SymbolInfoDouble(sym, SYMBOL_ASK), bid = SymbolInfoDouble(sym, SYMBOL_BID);
   int dg = (int)SymbolInfoInteger(sym, SYMBOL_DIGITS);
   bool ok;
   if(dir > 0) ok = trade.Buy (lots, sym, ask, NormalizeDouble(ask * (1 - SafetyStopPct / 100), dg), 0, "BaqerBreakout");
   else        ok = trade.Sell(lots, sym, bid, NormalizeDouble(bid * (1 + SafetyStopPct / 100), dg), 0, "BaqerBreakout");
   Print("BaqerBreakout ", sym, dir > 0 ? " BUY " : " SELL ", ok ? "ok" : "failed: " + trade.ResultRetcodeDescription());
   return sym + (dir > 0 ? ": BUY " : ": SELL ") + (ok ? "opened" : "failed - " + trade.ResultRetcodeDescription());
}

void Work()
{
   if(!TerminalInfoInteger(TERMINAL_TRADE_ALLOWED) || !MQLInfoInteger(MQL_TRADE_ALLOWED))
   { Comment("BaqerBreakout\nTurn on Algo Trading (button at the top) and allow it in the EA settings"); return; }
   string a = Step(0, GoldSymbol, GoldLots, GoldChannel, GoldHold, true);
   string b = Step(1, EurSymbol,  EurLots,  EurChannel,  EurHold,  false);
   Comment("BaqerBreakout (hourly breakout)\n", a, "\n", b);
}
