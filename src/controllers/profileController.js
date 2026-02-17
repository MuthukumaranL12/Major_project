const { getDecryptedProfile } = require('../services/profileService');

const getMyProfile = async (req, res, next) => {
  try {
    const data = await getDecryptedProfile(req.user.userId);
    return res.status(200).json({ profile: data || null });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getMyProfile
};
