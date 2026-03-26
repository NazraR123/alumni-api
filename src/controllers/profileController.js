const Profile = require('../models/Profile');
const path = require('path');

// -- GET MY PROFILE --------------------------------------------
const getProfile = async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });
    res.json(profile);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// -- UPDATE BASIC INFO -----------------------------------------
const updateBasicInfo = async (req, res) => {
  try {
    const { fullName, bio, linkedinUrl } = req.body;
    const profile = await Profile.findOneAndUpdate(
      { user: req.user._id },
      { fullName, bio, linkedinUrl },
      { new: true }
    );
    if (!profile) return res.status(404).json({ error: 'Profile not found' });
    res.json({ message: 'Profile updated successfully', profile });
  } catch (error) {
    console.error('Update basic info error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// -- UPLOAD PROFILE IMAGE --------------------------------------
const uploadImage = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image file provided' });
    const imagePath = '/uploads/' + req.file.filename;
    const profile = await Profile.findOneAndUpdate(
      { user: req.user._id },
      { profileImage: imagePath },
      { new: true }
    );
    res.json({ message: 'Profile image uploaded successfully', imagePath, profile });
  } catch (error) {
    console.error('Upload image error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// -- ADD DEGREE ------------------------------------------------
const addDegree = async (req, res) => {
  try {
    const { title, institution, url, completionDate } = req.body;
    if (!title) return res.status(400).json({ error: 'Degree title is required' });
    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });
    profile.degrees.push({ title, institution, url, completionDate });
    await profile.save();
    res.status(201).json({ message: 'Degree added successfully', degrees: profile.degrees });
  } catch (error) {
    console.error('Add degree error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// -- EDIT DEGREE -----------------------------------------------
const editDegree = async (req, res) => {
  try {
    const { degreeId } = req.params;
    const { title, institution, url, completionDate } = req.body;
    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });
    const degree = profile.degrees.id(degreeId);
    if (!degree) return res.status(404).json({ error: 'Degree not found' });
    if (title) degree.title = title;
    if (institution) degree.institution = institution;
    if (url) degree.url = url;
    if (completionDate) degree.completionDate = completionDate;
    await profile.save();
    res.json({ message: 'Degree updated successfully', degrees: profile.degrees });
  } catch (error) {
    console.error('Edit degree error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// -- DELETE DEGREE ---------------------------------------------
const deleteDegree = async (req, res) => {
  try {
    const { degreeId } = req.params;
    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });
    profile.degrees.pull(degreeId);
    await profile.save();
    res.json({ message: 'Degree deleted successfully', degrees: profile.degrees });
  } catch (error) {
    console.error('Delete degree error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// -- ADD CERTIFICATION -----------------------------------------
const addCertification = async (req, res) => {
  try {
    const { title, institution, url, completionDate } = req.body;
    if (!title) return res.status(400).json({ error: 'Certification title is required' });
    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });
    profile.certifications.push({ title, institution, url, completionDate });
    await profile.save();
    res.status(201).json({ message: 'Certification added successfully', certifications: profile.certifications });
  } catch (error) {
    console.error('Add certification error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// -- EDIT CERTIFICATION ----------------------------------------
const editCertification = async (req, res) => {
  try {
    const { certId } = req.params;
    const { title, institution, url, completionDate } = req.body;
    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });
    const cert = profile.certifications.id(certId);
    if (!cert) return res.status(404).json({ error: 'Certification not found' });
    if (title) cert.title = title;
    if (institution) cert.institution = institution;
    if (url) cert.url = url;
    if (completionDate) cert.completionDate = completionDate;
    await profile.save();
    res.json({ message: 'Certification updated successfully', certifications: profile.certifications });
  } catch (error) {
    console.error('Edit certification error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// -- DELETE CERTIFICATION --------------------------------------
const deleteCertification = async (req, res) => {
  try {
    const { certId } = req.params;
    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });
    profile.certifications.pull(certId);
    await profile.save();
    res.json({ message: 'Certification deleted successfully', certifications: profile.certifications });
  } catch (error) {
    console.error('Delete certification error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// -- ADD LICENCE -----------------------------------------------
const addLicence = async (req, res) => {
  try {
    const { title, institution, url, completionDate } = req.body;
    if (!title) return res.status(400).json({ error: 'Licence title is required' });
    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });
    profile.licences.push({ title, institution, url, completionDate });
    await profile.save();
    res.status(201).json({ message: 'Licence added successfully', licences: profile.licences });
  } catch (error) {
    console.error('Add licence error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// -- EDIT LICENCE ----------------------------------------------
const editLicence = async (req, res) => {
  try {
    const { licenceId } = req.params;
    const { title, institution, url, completionDate } = req.body;
    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });
    const licence = profile.licences.id(licenceId);
    if (!licence) return res.status(404).json({ error: 'Licence not found' });
    if (title) licence.title = title;
    if (institution) licence.institution = institution;
    if (url) licence.url = url;
    if (completionDate) licence.completionDate = completionDate;
    await profile.save();
    res.json({ message: 'Licence updated successfully', licences: profile.licences });
  } catch (error) {
    console.error('Edit licence error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// -- DELETE LICENCE --------------------------------------------
const deleteLicence = async (req, res) => {
  try {
    const { licenceId } = req.params;
    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });
    profile.licences.pull(licenceId);
    await profile.save();
    res.json({ message: 'Licence deleted successfully', licences: profile.licences });
  } catch (error) {
    console.error('Delete licence error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// -- ADD COURSE ------------------------------------------------
const addCourse = async (req, res) => {
  try {
    const { title, institution, url, completionDate } = req.body;
    if (!title) return res.status(400).json({ error: 'Course title is required' });
    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });
    profile.professionalCourses.push({ title, institution, url, completionDate });
    await profile.save();
    res.status(201).json({ message: 'Course added successfully', courses: profile.professionalCourses });
  } catch (error) {
    console.error('Add course error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// -- EDIT COURSE -----------------------------------------------
const editCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { title, institution, url, completionDate } = req.body;
    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });
    const course = profile.professionalCourses.id(courseId);
    if (!course) return res.status(404).json({ error: 'Course not found' });
    if (title) course.title = title;
    if (institution) course.institution = institution;
    if (url) course.url = url;
    if (completionDate) course.completionDate = completionDate;
    await profile.save();
    res.json({ message: 'Course updated successfully', courses: profile.professionalCourses });
  } catch (error) {
    console.error('Edit course error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// -- DELETE COURSE ---------------------------------------------
const deleteCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });
    profile.professionalCourses.pull(courseId);
    await profile.save();
    res.json({ message: 'Course deleted successfully', courses: profile.professionalCourses });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// -- ADD EMPLOYMENT --------------------------------------------
const addEmployment = async (req, res) => {
  try {
    const { company, role, startDate, endDate, description } = req.body;
    if (!company) return res.status(400).json({ error: 'Company name is required' });
    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });
    profile.employmentHistory.push({ company, role, startDate, endDate, description });
    await profile.save();
    res.status(201).json({ message: 'Employment added successfully', employment: profile.employmentHistory });
  } catch (error) {
    console.error('Add employment error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// -- EDIT EMPLOYMENT -------------------------------------------
const editEmployment = async (req, res) => {
  try {
    const { employmentId } = req.params;
    const { company, role, startDate, endDate, description } = req.body;
    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });
    const employment = profile.employmentHistory.id(employmentId);
    if (!employment) return res.status(404).json({ error: 'Employment not found' });
    if (company) employment.company = company;
    if (role) employment.role = role;
    if (startDate) employment.startDate = startDate;
    if (endDate) employment.endDate = endDate;
    if (description) employment.description = description;
    await profile.save();
    res.json({ message: 'Employment updated successfully', employment: profile.employmentHistory });
  } catch (error) {
    console.error('Edit employment error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// -- DELETE EMPLOYMENT -----------------------------------------
const deleteEmployment = async (req, res) => {
  try {
    const { employmentId } = req.params;
    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });
    profile.employmentHistory.pull(employmentId);
    await profile.save();
    res.json({ message: 'Employment deleted successfully', employment: profile.employmentHistory });
  } catch (error) {
    console.error('Delete employment error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// -- PROFILE COMPLETION STATUS ---------------------------------
const getCompletionStatus = async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });
    const checks = {
      fullName: !!profile.fullName,
      bio: !!profile.bio,
      linkedinUrl: !!profile.linkedinUrl,
      profileImage: !!profile.profileImage,
      hasDegree: profile.degrees.length > 0,
      hasCertification: profile.certifications.length > 0,
      hasLicence: profile.licences.length > 0,
      hasCourse: profile.professionalCourses.length > 0,
      hasEmployment: profile.employmentHistory.length > 0
    };
    const completed = Object.values(checks).filter(Boolean).length;
    const total = Object.keys(checks).length;
    const percentage = Math.round((completed / total) * 100);
    res.json({ completionPercentage: percentage, completed, total, checks });
  } catch (error) {
    console.error('Completion status error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = {
  getProfile, updateBasicInfo, uploadImage,
  addDegree, editDegree, deleteDegree,
  addCertification, editCertification, deleteCertification,
  addLicence, editLicence, deleteLicence,
  addCourse, editCourse, deleteCourse,
  addEmployment, editEmployment, deleteEmployment,
  getCompletionStatus
};
