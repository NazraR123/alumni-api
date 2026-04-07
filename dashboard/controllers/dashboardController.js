const axios = require('axios');
const BASE_URL = 'http://localhost:3000';

const getHeaders = (req) => ({ Authorization: 'Bearer ' + req.session.token });

const getLogin = (req, res) => res.render('login', {
  error: req.flash('error'),
  success: req.flash('success')
});

const postLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const response = await axios.post(BASE_URL + '/api/auth/login', { email, password });
    req.session.user = response.data.user;
    req.session.token = response.data.token;
    try {
      const keyResponse = await axios.post(
        BASE_URL + '/api/developer/keys',
        { keyName: 'Dashboard Session Key', clientType: 'analytics_dashboard' },
        { headers: { Authorization: 'Bearer ' + response.data.token } }
      );
      req.session.apiKey = keyResponse.data.token;
    } catch (e) {
      req.session.apiKey = response.data.token;
    }
    res.redirect('/dashboard');
  } catch (error) {
    req.flash('error', error.response?.data?.error || 'Login failed');
    res.redirect('/login');
  }
};

const getRegister = (req, res) => res.render('register', {
  error: req.flash('error'),
  success: req.flash('success')
});

const postRegister = async (req, res) => {
  try {
    const { email, password, fullName, bio, linkedinUrl } = req.body;

    // Step 1: Register the account
    await axios.post(BASE_URL + '/api/auth/register', { email, password });

    // Step 2: Login to get token
    const loginRes = await axios.post(BASE_URL + '/api/auth/login', { email, password });
    const token = loginRes.data.token;

    // Step 3: Update profile with extra details if provided
    if (fullName || bio || linkedinUrl) {
      try {
        await axios.put(
          BASE_URL + '/api/profile/basic',
          { fullName: fullName || '', bio: bio || '', linkedinUrl: linkedinUrl || '' },
          { headers: { Authorization: 'Bearer ' + token } }
        );
      } catch (e) {
        console.log('Profile update skipped:', e.message);
      }
    }

    req.flash('success', 'Registered successfully! You can now login.');
    res.redirect('/login');
  } catch (error) {
    req.flash('error', error.response?.data?.error || 'Registration failed');
    res.redirect('/register');
  }
};

const logout = (req, res) => { req.session.destroy(); res.redirect('/login'); };

const getDashboard = async (req, res) => {
  try {
    const headers = { Authorization: 'Bearer ' + req.session.apiKey };
    const summary = await axios.get(BASE_URL + '/api/analytics/summary', { headers });
    res.render('dashboard', {
      user: req.session.user,
      summary: summary.data,
      error: req.flash('error')
    });
  } catch (error) {
    res.render('dashboard', {
      user: req.session.user,
      summary: { totalAlumni:0, totalCertifications:0, totalDegrees:0, totalEmploymentRecords:0, totalCourses:0 },
      error: ''
    });
  }
};

const getAlumni = async (req, res) => {
  try {
    const headers = { Authorization: 'Bearer ' + req.session.apiKey };
    const response = await axios.get(BASE_URL + '/api/analytics/alumni', { headers });
    res.render('alumni', {
      user: req.session.user,
      alumni: response.data.alumni || [],
      total: response.data.total || 0,
      error: ''
    });
  } catch (error) {
    res.render('alumni', { user: req.session.user, alumni: [], total: 0, error: 'Could not load alumni data' });
  }
};

const getTrends = async (req, res) => {
  try {
    const headers = { Authorization: 'Bearer ' + req.session.apiKey };
    const [skills, employment, jobs, employers, certs, courses, degrees] = await Promise.all([
      axios.get(BASE_URL + '/api/analytics/skills-gap', { headers }),
      axios.get(BASE_URL + '/api/analytics/employment-by-industry', { headers }),
      axios.get(BASE_URL + '/api/analytics/top-job-titles', { headers }),
      axios.get(BASE_URL + '/api/analytics/top-employers', { headers }),
      axios.get(BASE_URL + '/api/analytics/certification-trends', { headers }),
      axios.get(BASE_URL + '/api/analytics/course-completion', { headers }),
      axios.get(BASE_URL + '/api/analytics/degree-distribution', { headers }),
    ]);
    res.render('trends', {
      user: req.session.user,
      skillsGap:    JSON.stringify(skills.data.data    || []),
      employment:   JSON.stringify(employment.data.data || []),
      topJobs:      JSON.stringify(jobs.data.data       || []),
      topEmployers: JSON.stringify(employers.data.data  || []),
      certTrends:   JSON.stringify(certs.data.data      || []),
      courses:      JSON.stringify(courses.data.data    || []),
      degrees:      JSON.stringify(degrees.data.data    || []),
    });
  } catch (error) {
    res.render('trends', {
      user: req.session.user,
      skillsGap:'[]', employment:'[]', topJobs:'[]',
      topEmployers:'[]', certTrends:'[]', courses:'[]', degrees:'[]'
    });
  }
};

const getBidding = async (req, res) => {
  try {
    const headers = getHeaders(req);
    const [tomorrow, monthly, history] = await Promise.all([
      axios.get(BASE_URL + '/api/bids/tomorrow', { headers }),
      axios.get(BASE_URL + '/api/bids/monthly-limit', { headers }),
      axios.get(BASE_URL + '/api/bids/history', { headers }),
    ]);
    let bidStatus = 'NO BID';
    if (tomorrow.data.myCurrentBid) {
      try {
        const st = await axios.get(BASE_URL + '/api/bids/status', { headers });
        bidStatus = st.data.status;
      } catch (e) { bidStatus = 'ACTIVE'; }
    }
    res.render('bidding', {
      user: req.session.user,
      tomorrowSlot: tomorrow.data,
      monthlyLimit: monthly.data,
      bidHistory: history.data.bids || [],
      bidStatus,
      error: req.flash('error'),
      success: req.flash('success')
    });
  } catch (error) {
    res.render('bidding', {
      user: req.session.user,
      tomorrowSlot: { totalBidsPlaced:0, myCurrentBid:null },
      monthlyLimit: { used:0, max:3, remaining:3 },
      bidHistory: [],
      bidStatus: 'NO BID',
      error: 'Could not load bidding data',
      success: ''
    });
  }
};

const placeBid = async (req, res) => {
  try {
    await axios.post(BASE_URL + '/api/bids/place',
      { amount: Number(req.body.amount) },
      { headers: getHeaders(req) }
    );
    req.flash('success', 'Bid placed successfully!');
  } catch (error) {
    req.flash('error', error.response?.data?.error || 'Could not place bid');
  }
  res.redirect('/bidding');
};

const updateBid = async (req, res) => {
  try {
    await axios.put(BASE_URL + '/api/bids/update',
      { amount: Number(req.body.amount) },
      { headers: getHeaders(req) }
    );
    req.flash('success', 'Bid updated successfully!');
  } catch (error) {
    req.flash('error', error.response?.data?.error || 'Could not update bid');
  }
  res.redirect('/bidding');
};

const cancelBid = async (req, res) => {
  try {
    await axios.delete(BASE_URL + '/api/bids/cancel', { headers: getHeaders(req) });
    req.flash('success', 'Bid cancelled successfully!');
  } catch (error) {
    req.flash('error', error.response?.data?.error || 'Could not cancel bid');
  }
  res.redirect('/bidding');
};

module.exports = {
  getLogin, postLogin, getRegister, postRegister,
  logout, getDashboard, getAlumni, getTrends,
  getBidding, placeBid, updateBid, cancelBid
};
