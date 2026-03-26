const Bid = require('../models/Bid');
const Profile = require('../models/Profile');

// -- VIEW TOMORROW SLOT ----------------------------------------
// Shows info about tomorrow's bidding slot
const viewTomorrowSlot = async (req, res) => {
  try {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    // Count how many bids exist for tomorrow
    const totalBids = await Bid.countDocuments({ bidDate: tomorrow, status: 'active' });

    // Check if current user already has a bid for tomorrow
    const myBid = await Bid.findOne({ alumnus: req.user._id, bidDate: tomorrow, status: 'active' });

    // Check monthly limit for this user
    const profile = await Profile.findOne({ user: req.user._id });
    const maxAllowed = profile.attendedEventThisMonth ? 4 : 3;
    const remaining = maxAllowed - profile.monthlyAppearances;

    res.json({
      slotDate: tomorrow,
      totalBidsPlaced: totalBids,
      myCurrentBid: myBid ? { amount: myBid.amount, status: myBid.status } : null,
      monthlyLimitStatus: {
        used: profile.monthlyAppearances,
        max: maxAllowed,
        remaining: remaining > 0 ? remaining : 0
      }
    });
  } catch (error) {
    console.error('View tomorrow slot error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// -- PLACE BID -------------------------------------------------
const placeBid = async (req, res) => {
  try {
    const { amount } = req.body;

    // Validate amount
    if (!amount || amount < 1) {
      return res.status(400).json({ error: 'Bid amount must be at least 1' });
    }

    // Check monthly limit
    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });

    const maxAllowed = profile.attendedEventThisMonth ? 4 : 3;
    if (profile.monthlyAppearances >= maxAllowed) {
      return res.status(400).json({ error: 'Monthly bid limit reached. You have been featured the maximum times this month.' });
    }

    // Check if profile is complete enough to bid
    if (!profile.fullName) {
      return res.status(400).json({ error: 'Please complete your profile before bidding' });
    }

    // Tomorrows date for the bid slot
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    // Check if already has active bid for tomorrow
    const existingBid = await Bid.findOne({
      alumnus: req.user._id,
      bidDate: tomorrow,
      status: 'active'
    });

    if (existingBid) {
      return res.status(400).json({ error: 'You already have an active bid for tomorrow. Use update bid to increase it.' });
    }

    // Create the bid
    const bid = await Bid.create({
      alumnus: req.user._id,
      amount,
      bidDate: tomorrow
    });

    // Check if currently winning (blind - dont reveal highest bid amount!)
    const highestBid = await Bid.findOne({
      bidDate: tomorrow,
      status: 'active'
    }).sort({ amount: -1 });

    const isWinning = highestBid && highestBid.alumnus.toString() === req.user._id.toString();

    res.status(201).json({
      message: 'Bid placed successfully',
      bidId: bid._id,
      bidDate: tomorrow,
      status: isWinning ? 'WINNING' : 'NOT_WINNING'
      // NOTE: We never reveal the highest bid amount - blind bidding!
    });

  } catch (error) {
    console.error('Place bid error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// -- UPDATE BID (increase only) --------------------------------
const updateBid = async (req, res) => {
  try {
    const { amount } = req.body;

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    // Find existing bid
    const bid = await Bid.findOne({
      alumnus: req.user._id,
      bidDate: tomorrow,
      status: 'active'
    });

    if (!bid) {
      return res.status(404).json({ error: 'No active bid found for tomorrow' });
    }

    // Only allow increases, never decreases
    if (amount <= bid.amount) {
      return res.status(400).json({ error: 'New bid must be higher than current bid of ' + bid.amount });
    }

    bid.amount = amount;
    await bid.save();

    // Check winning status (blind - no amounts revealed!)
    const highestBid = await Bid.findOne({
      bidDate: tomorrow,
      status: 'active'
    }).sort({ amount: -1 });

    const isWinning = highestBid && highestBid.alumnus.toString() === req.user._id.toString();

    res.json({
      message: 'Bid updated successfully',
      bidId: bid._id,
      status: isWinning ? 'WINNING' : 'NOT_WINNING'
      // NOTE: Never reveal highest bid amount!
    });

  } catch (error) {
    console.error('Update bid error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// -- CANCEL BID ------------------------------------------------
const cancelBid = async (req, res) => {
  try {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    const bid = await Bid.findOne({
      alumnus: req.user._id,
      bidDate: tomorrow,
      status: 'active'
    });

    if (!bid) {
      return res.status(404).json({ error: 'No active bid found for tomorrow' });
    }

    bid.status = 'cancelled';
    await bid.save();

    res.json({ message: 'Bid cancelled successfully' });

  } catch (error) {
    console.error('Cancel bid error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// -- GET BID STATUS --------------------------------------------
const getBidStatus = async (req, res) => {
  try {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    const bid = await Bid.findOne({
      alumnus: req.user._id,
      bidDate: tomorrow,
      status: 'active'
    });

    if (!bid) {
      return res.status(404).json({ error: 'No active bid for tomorrow' });
    }

    // Find highest bid for tomorrow
    const highestBid = await Bid.findOne({
      bidDate: tomorrow,
      status: 'active'
    }).sort({ amount: -1 });

    const isWinning = highestBid && highestBid.alumnus.toString() === req.user._id.toString();

    res.json({
      bidDate: tomorrow,
      status: isWinning ? 'WINNING' : 'NOT_WINNING',
      // Never reveal actual amounts - blind bidding!
      message: isWinning
        ? 'You are currently winning! Keep monitoring as others may outbid you.'
        : 'You are not currently winning. Consider increasing your bid.'
    });

  } catch (error) {
    console.error('Get bid status error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// -- BID HISTORY -----------------------------------------------
const getBidHistory = async (req, res) => {
  try {
    const bids = await Bid.find({ alumnus: req.user._id })
      .sort({ createdAt: -1 }); // newest first

    res.json({ totalBids: bids.length, bids });

  } catch (error) {
    console.error('Get bid history error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// -- MONTHLY LIMIT STATUS --------------------------------------
const getMonthlyLimit = async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });

    const maxAllowed = profile.attendedEventThisMonth ? 4 : 3;
    const remaining = maxAllowed - profile.monthlyAppearances;

    res.json({
      used: profile.monthlyAppearances,
      max: maxAllowed,
      remaining: remaining > 0 ? remaining : 0,
      attendedEvent: profile.attendedEventThisMonth,
      message: remaining > 0
        ? 'You can still win ' + remaining + ' more time(s) this month'
        : 'You have reached your monthly limit'
    });

  } catch (error) {
    console.error('Monthly limit error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// -- SELECT WINNER (runs automatically at midnight via cron) ---
const selectWinner = async () => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Find highest active bid for today
    const winningBid = await Bid.findOne({
      bidDate: today,
      status: 'active'
    }).sort({ amount: -1 });

    if (!winningBid) {
      console.log('No bids found for today:', today);
      return;
    }

    // Check monthly limit for winner
    const winnerProfile = await Profile.findOne({ user: winningBid.alumnus });
    const maxAllowed = winnerProfile.attendedEventThisMonth ? 4 : 3;

    if (winnerProfile.monthlyAppearances >= maxAllowed) {
      console.log('Winner has reached monthly limit, finding next highest bid...');
      // Find next eligible winner
      const allBids = await Bid.find({ bidDate: today, status: 'active' }).sort({ amount: -1 });
      for (const bid of allBids) {
        const profile = await Profile.findOne({ user: bid.alumnus });
        const max = profile.attendedEventThisMonth ? 4 : 3;
        if (profile.monthlyAppearances < max) {
          winningBid = bid;
          winnerProfile = profile;
          break;
        }
      }
    }

    // Mark winning bid
    winningBid.status = 'won';
    winningBid.isWinner = true;
    await winningBid.save();

    // Mark all other bids as lost
    await Bid.updateMany(
      { bidDate: today, status: 'active', _id: { $ne: winningBid._id } },
      { status: 'lost' }
    );

    // Update winner profile
    winnerProfile.isActiveToday = true;
    winnerProfile.monthlyAppearances += 1;
    await winnerProfile.save();

    // Reset all other profiles isActiveToday to false
    await Profile.updateMany(
      { user: { $ne: winningBid.alumnus } },
      { isActiveToday: false }
    );

    console.log('Winner selected for', today, ':', winningBid.alumnus);

  } catch (error) {
    console.error('Select winner error:', error);
  }
};

module.exports = {
  viewTomorrowSlot, placeBid, updateBid,
  cancelBid, getBidStatus, getBidHistory,
  getMonthlyLimit, selectWinner
};
