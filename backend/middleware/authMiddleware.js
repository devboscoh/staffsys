export const checkRole = (...allowedRoles) => {
    return (req, res, next) => {
      if (!req.auth) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      
      const userRole = req.auth.sessionClaims?.metadata?.role || 'staff';
      
      if (!allowedRoles.includes(userRole)) {
        return res.status(403).json({ 
          message: 'Forbidden: Insufficient permissions' 
        });
      }
      
      req.userRole = userRole;
      next();
    };
  };
  