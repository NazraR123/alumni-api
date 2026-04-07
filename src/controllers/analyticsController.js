const Profile = require('../models/Profile');
const User = require('../models/User');

//  SKILLS GAP 
// Shows what certifications alumni got AFTER graduating
const getSkillsGap = async (req, res) => {
  try {
    const profiles = await Profile.find({});
    const certCount = {};
    profiles.forEach(p => {
      p.certifications.forEach(c => {
        const name = c.title || 'Unknown';
        certCount[name] = (certCount[name] || 0) + 1;
      });
    });
    const sorted = Object.entries(certCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, count]) => ({ name, count }));
    res.json({ data: sorted });
  } catch (error) {
    console.error('Skills gap error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

//  EMPLOYMENT BY INDUSTRY 
const getEmploymentByIndustry = async (req, res) => {
  try {
    const profiles = await Profile.find({});
    const industries = {};
    profiles.forEach(p => {
      p.employmentHistory.forEach(e => {
        const role = e.role || 'Unknown';
        industries[role] = (industries[role] || 0) + 1;
      });
    });
    const sorted = Object.entries(industries)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([name, count]) => ({ name, count }));
    res.json({ data: sorted });
  } catch (error) {
    console.error('Employment industry error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

//  TOP JOB TITLES 
const getTopJobTitles = async (req, res) => {
  try {
    const profiles = await Profile.find({});
    const titles = {};
    profiles.forEach(p => {
      p.employmentHistory.forEach(e => {
        if (e.role) {
          titles[e.role] = (titles[e.role] || 0) + 1;
        }
      });
    });
    const sorted = Object.entries(titles)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([title, count]) => ({ title, count }));
    res.json({ data: sorted });
  } catch (error) {
    console.error('Top job titles error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

//  TOP EMPLOYERS 
const getTopEmployers = async (req, res) => {
  try {
    const profiles = await Profile.find({});
    const employers = {};
    profiles.forEach(p => {
      p.employmentHistory.forEach(e => {
        if (e.company) {
          employers[e.company] = (employers[e.company] || 0) + 1;
        }
      });
    });
    const sorted = Object.entries(employers)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([company, count]) => ({ company, count }));
    res.json({ data: sorted });
  } catch (error) {
    console.error('Top employers error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

//  CERTIFICATION TRENDS 
const getCertificationTrends = async (req, res) => {
  try {
    const profiles = await Profile.find({});
    const trends = {};
    profiles.forEach(p => {
      p.certifications.forEach(c => {
        if (c.completionDate) {
          const month = new Date(c.completionDate).toLocaleString('default', { month: 'short', year: 'numeric' });
          trends[month] = (trends[month] || 0) + 1;
        }
      });
    });
    const sorted = Object.entries(trends)
      .map(([month, count]) => ({ month, count }));
    res.json({ data: sorted });
  } catch (error) {
    console.error('Certification trends error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

//  COURSE COMPLETION 
const getCourseCompletion = async (req, res) => {
  try {
    const profiles = await Profile.find({});
    const courses = {};
    profiles.forEach(p => {
      p.professionalCourses.forEach(c => {
        if (c.title) {
          courses[c.title] = (courses[c.title] || 0) + 1;
        }
      });
    });
    const sorted = Object.entries(courses)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([title, count]) => ({ title, count }));
    res.json({ data: sorted });
  } catch (error) {
    console.error('Course completion error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

//  DEGREE DISTRIBUTION 
const getDegreeDistribution = async (req, res) => {
  try {
    const profiles = await Profile.find({});
    const degrees = {};
    profiles.forEach(p => {
      p.degrees.forEach(d => {
        if (d.title) {
          degrees[d.title] = (degrees[d.title] || 0) + 1;
        }
      });
    });
    const sorted = Object.entries(degrees)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([title, count]) => ({ title, count }));
    res.json({ data: sorted });
  } catch (error) {
    console.error('Degree distribution error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

//  ALUMNI SUMMARY 
const getAlumniSummary = async (req, res) => {
  try {
    const totalAlumni = await User.countDocuments({ role: 'alumnus' });
    const profiles = await Profile.find({});
    const totalCerts = profiles.reduce((sum, p) => sum + p.certifications.length, 0);
    const totalDegrees = profiles.reduce((sum, p) => sum + p.degrees.length, 0);
    const totalJobs = profiles.reduce((sum, p) => sum + p.employmentHistory.length, 0);
    const totalCourses = profiles.reduce((sum, p) => sum + p.professionalCourses.length, 0);
    res.json({
      totalAlumni,
      totalCertifications: totalCerts,
      totalDegrees,
      totalEmploymentRecords: totalJobs,
      totalCourses
    });
  } catch (error) {
    console.error('Alumni summary error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

//  GET ALL ALUMNI LIST 
const getAllAlumni = async (req, res) => {
  try {
    const profiles = await Profile.find({ fullName: { $exists: true, $ne: null } })
      .populate('user', 'email')
      .select('fullName bio linkedinUrl profileImage degrees certifications employmentHistory monthlyAppearances isActiveToday');
    res.json({ total: profiles.length, alumni: profiles });
  } catch (error) {
    console.error('Get all alumni error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = {
  getSkillsGap, getEmploymentByIndustry, getTopJobTitles,
  getTopEmployers, getCertificationTrends, getCourseCompletion,
  getDegreeDistribution, getAlumniSummary, getAllAlumni
};
