//+------------------------------------------------------------------+
//| BAQER SNIPER - Expert Advisor for MetaTrader 5                   |
//| Same rules as the TradingView version (baqer-indicator.pine).    |
//| Indices (US500 / US100), New York time, 5-minute bars:           |
//|  Set A: box 08:00-09:30. Close beyond box +/- 0.2 ATR between     |
//|         09:30-09:45, same side as yesterday's close, other side   |
//|         not swept first, box <= 0.35 x daily ATR.                 |
//|         Market entry, stop = other side, target 4R.               |
//|  Set B: box 09:30-10:00. Close beyond box +/- 0.5 ATR between     |
//|         10:00-11:00, same filters, box <= 0.5 x daily ATR.        |
//|         Limit at box edge (12 bars), stop = box middle, target 1.5R|
//|  False break of box A (US100 by default): 09:30-11:30, price     |
//|         sweeps one side and closes back inside past the previous  |
//|         bar; stop beyond the sweep, target = other side of box.   |
//|  Everything closed at 15:55 New York.                            |
//| Gold (XAUUSD), UTC: Asia box 00:00-06:00. Until 12:00 a close    |
//|  beyond box +/- 0.2 ATR with EMA50/EMA200. Limit at edge+0.2 ATR  |
//|  (24 bars), stop = box middle, target 2R, closed after 144 bars. |
//| Past results only; no promise of future profit.                  |
//+------------------------------------------------------------------+
#property copyright "BAQER SNIPER"
#property version   "1.00"

#include <Trade/Trade.mqh>

enum EMode { MODE_AUTO = 0, MODE_INDICES = 1, MODE_GOLD = 2 };
enum EFalse { F_AUTO_US100 = 0, F_ALWAYS = 1, F_OFF = 2 };

input EMode  InpMode        = MODE_AUTO;     // Asset: Auto / Indices / Gold
input bool   InpUseA        = true;          // Set A (pre-market box)
input bool   InpUseB        = true;          // Set B (first 30 minutes box)
input EFalse InpFalse       = F_AUTO_US100;  // False break of box A
input int    InpServerMinusNY = 7;           // Server time minus New York time (hours). Most brokers: 7
input double InpRiskPercent = 1.0;           // Risk per trade in % of balance (0 = fixed lots)
input double InpFixedLots   = 0.10;          // Fixed lots (used when risk % = 0)
input bool   InpDrawBoxes   = true;          // Draw boxes on the chart
input long   InpMagic       = 770077;        // Magic number

CTrade trade;
bool   isGold = false, useF = false;
int    hE50 = INVALID_HANDLE, hE200 = INVALID_HANDLE;
datetime lastBar = 0;

// ---- indices state ----
int    curNYKey = -1;
double rthClose = EMPTY_VALUE, prevClose = EMPTY_VALUE;
double aHi, aLo, bHi, bLo, fxh, fxl, dATR = 0;
int    aN, bN;
bool   aDone, aSH, aSL, bDone, bSH, bSL, fDone, fSH, fSL;
ulong  bTicket = 0; int bBars = 0;
// ---- gold state ----
int    curUKey = -1;
double gHi, gLo; bool gDone; bool gHave;
ulong  gTicket = 0; int gBars = -1; datetime gOpenTime = 0;
int    barsSeen = 0;

//+------------------------------------------------------------------+
bool Has(string s, string p) { return StringFind(s, p) >= 0; }

int OnInit()
{
   string s = _Symbol; StringToUpper(s);
   isGold = InpMode == MODE_GOLD || (InpMode == MODE_AUTO && (Has(s, "XAU") || Has(s, "GOLD")));
   useF = InpFalse == F_ALWAYS || (InpFalse == F_AUTO_US100 &&
          (Has(s, "100") || Has(s, "NAS") || Has(s, "NDX") || Has(s, "NDQ") || Has(s, "TEC") || Has(s, "QQQ")));
   trade.SetExpertMagicNumber(InpMagic);
   hE50  = iMA(_Symbol, PERIOD_M5, 50, 0, MODE_EMA, PRICE_CLOSE);
   hE200 = iMA(_Symbol, PERIOD_M5, 200, 0, MODE_EMA, PRICE_CLOSE);
   if(hE50 == INVALID_HANDLE || hE200 == INVALID_HANDLE) return INIT_FAILED;
   ResetNY(); ResetGold();
   Print("BAQER SNIPER started: ", isGold ? "Gold (Asia box)" : (useF ? "Indices A+B+False break" : "Indices A+B"));
   return INIT_SUCCEEDED;
}

void OnDeinit(const int reason)
{
   if(hE50 != INVALID_HANDLE) IndicatorRelease(hE50);
   if(hE200 != INVALID_HANDLE) IndicatorRelease(hE200);
}

//+------------------------------------------------------------------+
// time helpers
int NthSunday(int year, int mon, int n)
{
   MqlDateTime t; t.year = year; t.mon = mon; t.day = 1; t.hour = 12; t.min = 0; t.sec = 0;
   datetime d = StructToTime(t); TimeToStruct(d, t);
   int first = 1 + (7 - t.day_of_week) % 7;
   return first + (n - 1) * 7;
}
bool UsDst(const MqlDateTime &ny)
{
   if(ny.mon < 3 || ny.mon > 11) return false;
   if(ny.mon > 3 && ny.mon < 11) return true;
   if(ny.mon == 3) return ny.day >= NthSunday(ny.year, 3, 2);
   return ny.day < NthSunday(ny.year, 11, 1);
}
datetime ToNY(datetime server) { return server - InpServerMinusNY * 3600; }
datetime ToUTC(datetime server)
{
   datetime ny = ToNY(server); MqlDateTime t; TimeToStruct(ny, t);
   return ny + (UsDst(t) ? 4 : 5) * 3600;
}
int DayKey(datetime t) { MqlDateTime s; TimeToStruct(t, s); return s.year * 1000 + s.day_of_year; }
int Minute(datetime t) { MqlDateTime s; TimeToStruct(t, s); return s.hour * 60 + s.min; }

//+------------------------------------------------------------------+
// ATR(14) like Pine ta.atr (RMA) on closed 5-minute bars
double AtrM5()
{
   MqlRates r[]; ArraySetAsSeries(r, false);
   int n = CopyRates(_Symbol, PERIOD_M5, 1, 400, r);
   if(n < 20) return 0;
   double a = r[0].high - r[0].low;
   for(int i = 1; i < n; i++)
   {
      double tr = MathMax(r[i].high, r[i-1].close) - MathMin(r[i].low, r[i-1].close);
      a = (a * 13 + tr) / 14;
   }
   return a;
}
// Yesterday's daily ATR(14), RMA
double DailyAtr()
{
   MqlRates r[]; ArraySetAsSeries(r, false);
   int n = CopyRates(_Symbol, PERIOD_D1, 1, 150, r);
   if(n < 20) return 0;
   double a = r[0].high - r[0].low;
   for(int i = 1; i < n; i++)
   {
      double tr = MathMax(r[i].high, r[i-1].close) - MathMin(r[i].low, r[i-1].close);
      a = (a * 13 + tr) / 14;
   }
   return a;
}

//+------------------------------------------------------------------+
double Lots(double entry, double sl)
{
   double vmin = SymbolInfoDouble(_Symbol, SYMBOL_VOLUME_MIN);
   double vmax = SymbolInfoDouble(_Symbol, SYMBOL_VOLUME_MAX);
   double step = SymbolInfoDouble(_Symbol, SYMBOL_VOLUME_STEP);
   double lots = InpFixedLots;
   if(InpRiskPercent > 0)
   {
      double tv = SymbolInfoDouble(_Symbol, SYMBOL_TRADE_TICK_VALUE);
      double ts = SymbolInfoDouble(_Symbol, SYMBOL_TRADE_TICK_SIZE);
      double dist = MathAbs(entry - sl);
      if(tv > 0 && ts > 0 && dist > 0)
         lots = AccountInfoDouble(ACCOUNT_BALANCE) * InpRiskPercent / 100.0 / (dist / ts * tv);
   }
   if(step > 0) lots = MathFloor(lots / step) * step;
   return MathMax(vmin, MathMin(vmax, lots));
}
double N(double p) { return NormalizeDouble(p, _Digits); }

bool Market(int d, double sl, double tp, string tag)
{
   double en = d > 0 ? SymbolInfoDouble(_Symbol, SYMBOL_ASK) : SymbolInfoDouble(_Symbol, SYMBOL_BID);
   double lots = Lots(en, sl);
   bool ok = d > 0 ? trade.Buy(lots, _Symbol, 0, N(sl), N(tp), tag) : trade.Sell(lots, _Symbol, 0, N(sl), N(tp), tag);
   if(!ok) Print(tag, " market order failed: ", trade.ResultRetcodeDescription());
   return ok;
}
// Limit at 'en'; if price is already past it, enter at market (same as a limit filled at once).
ulong Limit(int d, double en, double sl, double tp, string tag)
{
   double ask = SymbolInfoDouble(_Symbol, SYMBOL_ASK), bid = SymbolInfoDouble(_Symbol, SYMBOL_BID);
   if((d > 0 && ask <= en) || (d < 0 && bid >= en)) { Market(d, sl, tp, tag); return 0; }
   double lots = Lots(en, sl);
   bool ok = d > 0 ? trade.BuyLimit(lots, N(en), _Symbol, N(sl), N(tp), ORDER_TIME_GTC, 0, tag)
                   : trade.SellLimit(lots, N(en), _Symbol, N(sl), N(tp), ORDER_TIME_GTC, 0, tag);
   if(!ok) { Print(tag, " limit order failed: ", trade.ResultRetcodeDescription()); return 0; }
   return trade.ResultOrder();
}
bool OrderAlive(ulong t) { return t != 0 && OrderSelect(t); }
void CancelOrder(ulong &t) { if(OrderAlive(t)) trade.OrderDelete(t); t = 0; }
int MyPositions()
{
   int c = 0;
   for(int i = PositionsTotal() - 1; i >= 0; i--)
      if(PositionGetSymbol(i) == _Symbol && PositionGetInteger(POSITION_MAGIC) == InpMagic) c++;
   return c;
}
void CloseAll(string onlyTag = "")
{
   for(int i = PositionsTotal() - 1; i >= 0; i--)
   {
      ulong tk = PositionGetTicket(i);
      if(tk == 0 || PositionGetString(POSITION_SYMBOL) != _Symbol || PositionGetInteger(POSITION_MAGIC) != InpMagic) continue;
      if(onlyTag != "" && PositionGetString(POSITION_COMMENT) != onlyTag) continue;
      trade.PositionClose(tk);
   }
}

//+------------------------------------------------------------------+
void DrawBox(string name, datetime t1, datetime t2, double hi, double lo, color c)
{
   if(!InpDrawBoxes || MQLInfoInteger(MQL_OPTIMIZATION)) return;
   if(ObjectFind(0, name) < 0)
   {
      ObjectCreate(0, name, OBJ_RECTANGLE, 0, t1, hi, t2, lo);
      ObjectSetInteger(0, name, OBJPROP_COLOR, c);
      ObjectSetInteger(0, name, OBJPROP_FILL, true);
      ObjectSetInteger(0, name, OBJPROP_BACK, true);
      ObjectSetInteger(0, name, OBJPROP_SELECTABLE, false);
   }
   ObjectMove(0, name, 0, t1, hi);
   ObjectMove(0, name, 1, t2, lo);
}

//+------------------------------------------------------------------+
void ResetNY()
{
   aHi = aLo = bHi = bLo = fxh = fxl = EMPTY_VALUE;
   aN = bN = 0;
   aDone = aSH = aSL = bDone = bSH = bSL = fDone = fSH = fSL = false;
}
void ResetGold() { gHi = gLo = EMPTY_VALUE; gDone = false; gHave = false; }

datetime aStart = 0, bStart = 0, gStart = 0;

void OnTick()
{
   datetime t0 = iTime(_Symbol, PERIOD_M5, 0);
   if(t0 == 0 || t0 == lastBar) return;
   lastBar = t0;
   MqlRates r[]; ArraySetAsSeries(r, true);
   if(CopyRates(_Symbol, PERIOD_M5, 1, 2, r) < 2) return;   // r[0] = bar just closed, r[1] = the one before
   barsSeen++;
   if(isGold) GoldBar(r[0]); else IndexBar(r[0], r[1]);
}

//+------------------------------------------------------------------+
void IndexBar(const MqlRates &b, const MqlRates &pb)
{
   datetime ny = ToNY(b.time);
   int m = Minute(ny), key = DayKey(ny);
   if(key != curNYKey)
   {
      curNYKey = key;
      if(rthClose != EMPTY_VALUE) prevClose = rthClose;
      rthClose = EMPTY_VALUE;
      ResetNY();
      dATR = DailyAtr();
   }
   if(m >= 570 && m < 960) rthClose = b.close;
   double atr = AtrM5();
   if(atr <= 0) return;
   bool havePrev = prevClose != EMPTY_VALUE;

   // ---- Set A box 08:00-09:30 ----
   if(m >= 480 && m < 570)
   {
      aHi = aHi == EMPTY_VALUE ? b.high : MathMax(aHi, b.high);
      aLo = aLo == EMPTY_VALUE ? b.low  : MathMin(aLo, b.low);
      aN++;
      if(aN == 1) aStart = b.time;
      if(InpUseA) DrawBox("BQ_A_" + IntegerToString(key), aStart, b.time + 300, aHi, aLo, clrDarkOrange);
   }
   if(InpUseA && m >= 570 && m < 585 && !aDone && aN >= 2 && havePrev)
   {
      if(dATR > 0 && (aHi - aLo) > dATR * 0.35) aDone = true;
      else
      {
         int d = b.close > aHi + atr * 0.2 ? 1 : b.close < aLo - atr * 0.2 ? -1 : 0;
         if(d == 0) { if(b.high > aHi) aSH = true; if(b.low < aLo) aSL = true; }
         else if((d > 0 && aSL) || (d < 0 && aSH)) aDone = true;
         else if((d > 0 && b.close < prevClose) || (d < 0 && b.close > prevClose)) { }
         else
         {
            aDone = true;
            double en = b.close, sl = d > 0 ? aLo : aHi, risk = MathAbs(en - sl);
            if(risk > 0) Market(d, sl, en + d * risk * 4, "A");
         }
      }
   }

   // ---- False break of box A: 09:30-11:30 ----
   if(useF && m >= 570 && m < 690 && !fDone && aN >= 2 && havePrev)
   {
      fxh = fxh == EMPTY_VALUE ? b.high : MathMax(fxh, b.high);
      fxl = fxl == EMPTY_VALUE ? b.low  : MathMin(fxl, b.low);
      if(b.high > aHi) fSH = true;
      if(b.low < aLo) fSL = true;
      int d = fSH && b.close < aHi && b.close < pb.low ? -1 : fSL && b.close > aLo && b.close > pb.high ? 1 : 0;
      if(d != 0 && !((d > 0 && b.close < prevClose) || (d < 0 && b.close > prevClose)))
      {
         fDone = true;
         double en = b.close, sl = d < 0 ? fxh + atr * 0.05 : fxl - atr * 0.05, risk = MathAbs(en - sl);
         double tp = d < 0 ? aLo : aHi;
         if(risk > 0 && (tp - en) * d / risk >= 0.5) Market(d, sl, tp, "F");
      }
   }

   // ---- Set B box 09:30-10:00 ----
   if(m >= 570 && m < 600)
   {
      bHi = bHi == EMPTY_VALUE ? b.high : MathMax(bHi, b.high);
      bLo = bLo == EMPTY_VALUE ? b.low  : MathMin(bLo, b.low);
      bN++;
      if(bN == 1) bStart = b.time;
      if(InpUseB) DrawBox("BQ_B_" + IntegerToString(key), bStart, b.time + 300, bHi, bLo, clrDodgerBlue);
   }
   if(InpUseB && m >= 600 && m < 660 && !bDone && bN >= 2 && havePrev)
   {
      if(dATR > 0 && (bHi - bLo) > dATR * 0.5) bDone = true;
      else
      {
         int d = b.close > bHi + atr * 0.5 ? 1 : b.close < bLo - atr * 0.5 ? -1 : 0;
         if(d == 0) { if(b.high > bHi) bSH = true; if(b.low < bLo) bSL = true; }
         else if((d > 0 && bSL) || (d < 0 && bSH)) bDone = true;
         else if((d > 0 && b.close < prevClose) || (d < 0 && b.close > prevClose)) { }
         else
         {
            bDone = true;
            double en = d > 0 ? bHi : bLo, sl = (bHi + bLo) / 2, risk = MathAbs(en - sl);
            if(risk > 0) { bTicket = Limit(d, en, sl, en + d * risk * 1.5, "B"); bBars = 0; }
         }
      }
   }
   // pending B order lives 12 bars
   if(bTicket != 0)
   {
      bBars++;
      if(!OrderAlive(bTicket)) bTicket = 0;
      else if(bBars >= 12) CancelOrder(bTicket);
   }
   // close everything at 15:55 New York
   if(m >= 950 && m < 960)
   {
      CancelOrder(bTicket);
      CloseAll();
   }
}

//+------------------------------------------------------------------+
void GoldBar(const MqlRates &b)
{
   datetime u = ToUTC(b.time);
   int hU = Minute(u) / 60, key = DayKey(u);
   if(key != curUKey) { curUKey = key; ResetGold(); }
   double atr = AtrM5();
   if(atr <= 0) return;
   if(hU < 6)
   {
      if(!gHave) gStart = b.time;
      gHi = !gHave ? b.high : MathMax(gHi, b.high);
      gLo = !gHave ? b.low  : MathMin(gLo, b.low);
      gHave = true;
      DrawBox("BQ_G_" + IntegerToString(key), gStart, b.time + 300, gHi, gLo, clrGoldenrod);
   }
   else if(!gDone && hU < 12 && gHave && gHi > gLo && MyPositions() == 0 && !OrderAlive(gTicket))
   {
      double e50[1], e200[1];
      if(CopyBuffer(hE50, 0, 1, 1, e50) == 1 && CopyBuffer(hE200, 0, 1, 1, e200) == 1)
      {
         int d = b.close > gHi + atr * 0.2 ? 1 : b.close < gLo - atr * 0.2 ? -1 : 0;
         if(d != 0 && ((d > 0 && e50[0] > e200[0]) || (d < 0 && e50[0] < e200[0])))
         {
            gDone = true;
            double en = (d > 0 ? gHi : gLo) + d * atr * 0.2, sl = (gHi + gLo) / 2;
            double tp = en + d * MathAbs(en - sl) * 2;
            gTicket = Limit(d, en, sl, tp, "G");
            gBars = 0;
         }
      }
   }
   if(gBars >= 0)
   {
      gBars++;
      if(gBars == 24) CancelOrder(gTicket);
      if(gBars >= 144) { CloseAll("G"); gBars = -1; }
   }
}
//+------------------------------------------------------------------+
