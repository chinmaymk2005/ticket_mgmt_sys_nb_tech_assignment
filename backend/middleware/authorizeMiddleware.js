// check if logged-in user has allowed role
// use after authMiddleware: authorize('admin') or authorize('admin', 'user')
export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    // authMiddleware should run before this
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' })
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'You do not have access to this resource' })
    }

    next()
  }
}
