export const loginAdmin = (req, res) => {
  const { username, password } = req.body;
  const expectedUser = process.env.ADMIN_USER || "admin";
  const expectedPassword = process.env.ADMIN_PASSWORD || "12345";

  if (username === expectedUser && password === expectedPassword) {
    return res.status(200).json({
      success: true,
      message: "Admin authentication successful",
      admin: {
        username: expectedUser,
        role: "admin",
      },
    });
  }

  return res.status(401).json({
    success: false,
    message: "Invalid admin credentials",
  });
};
