// storeonline-backend/src/middleware/requireRole.js
export function requireRole(allowed = []) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: "Usuario no autenticado" });
    const { rol } = req.user;

    // El gerente puede hacer todo lo del admin
    const effectiveAllowed = new Set(
      allowed.flatMap(r => (r === "admin" ? ["admin", "gerente"] : [r]))
    );

    if (!effectiveAllowed.has(rol)) {
      return res.status(403).json({ message: "Permisos insuficientes" });
    }

    next();
  };
}
