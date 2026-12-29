/**************************************

INVESTORS:
Every network is a listed company, and its investors want it to stay
profitable. Each turn they look at its average profit over the last few
turns (what it earned, less what its photos cost: investments in engagement
& quality don't count against it), and work out what a share is worth:
STARTING_SHARE_PRICE at exactly the profit they want, in proportion above
or below it, and nothing at all with no profit.
When the price is above that, they sell and it falls; below it, they buy
and it rises, but more slowly (they punish a miss more than they reward a
beat).

The same rules for every network.

**************************************/

export const STARTING_SHARE_PRICE = 10;
export const PROFIT_TARGET = 2; // the average profit per turn investors want...
export const PROFIT_WINDOW = 5; // ...over this many turns (they don't judge until then)
export const SELL_OFF = 0.08; // the most the price falls in a turn
export const BUY_IN = 0.04; // the most the price rises in a turn
const MIN_SHARE_PRICE = 0.01;

export const makeStock = () => ({
  price: STARTING_SHARE_PRICE,
  profits: [], // the last PROFIT_WINDOW turns' profits
  turnProfit: 0, // so far this turn
  lastChange: 0, // the price's last move, as a fraction
});

/** The average profit per turn investors are looking at. */
export const averageProfit = (stock) =>
  stock.profits.length ? stock.profits.reduce((sum, p) => sum + p, 0) / stock.profits.length : 0;

/** Whether investors have seen enough turns to judge. */
export const judging = (stock) => stock.profits.length >= PROFIT_WINDOW;

/** What investors think a share is worth, on this average profit. */
export const fairPrice = (profit) => Math.max(0, (STARTING_SHARE_PRICE * profit) / PROFIT_TARGET);

/** The move investors make, as a fraction of the price: toward what they think it's worth. */
export const reaction = (price, profit) => {
  const gap = (fairPrice(profit) - price) / price;
  return gap < 0 ? Math.max(-SELL_OFF, gap) : Math.min(BUY_IN, gap);
};

/** A turn ends: investors look at the books, and buy or sell. Returns the price's move. */
export const closeTurn = (stock) => {
  stock.profits.push(stock.turnProfit);
  if (stock.profits.length > PROFIT_WINDOW) stock.profits.shift();
  stock.turnProfit = 0;
  const change = judging(stock) ? reaction(stock.price, averageProfit(stock)) : 0;
  stock.price = Math.max(MIN_SHARE_PRICE, stock.price * (1 + change));
  stock.lastChange = change;
  return change;
};
