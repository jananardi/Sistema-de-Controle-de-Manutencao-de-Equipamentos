exports.me = (req, res) => {
  const { id, nome, email, cargo } = req.user;
  res.json({ id, nome, email, cargo });
};
