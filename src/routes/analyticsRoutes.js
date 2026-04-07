const express = require('express');
const router = express.Router();
const { checkApiKey } = require('../middleware/apiKeyMiddleware');
const {
  getSkillsGap, getEmploymentByIndustry, getTopJobTitles,
  getTopEmployers, getCertificationTrends, getCourseCompletion,
  getDegreeDistribution, getAlumniSummary, getAllAlumni
} = require('../controllers/analyticsController');

// All analytics routes require API key
router.get('/skills-gap', checkApiKey, getSkillsGap);
router.get('/employment-by-industry', checkApiKey, getEmploymentByIndustry);
router.get('/top-job-titles', checkApiKey, getTopJobTitles);
router.get('/top-employers', checkApiKey, getTopEmployers);
router.get('/certification-trends', checkApiKey, getCertificationTrends);
router.get('/course-completion', checkApiKey, getCourseCompletion);
router.get('/degree-distribution', checkApiKey, getDegreeDistribution);
router.get('/summary', checkApiKey, getAlumniSummary);
router.get('/alumni', checkApiKey, getAllAlumni);

module.exports = router;
