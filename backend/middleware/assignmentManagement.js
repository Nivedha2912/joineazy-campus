function allowProfessorAssignmentManagement(req, res, next) {
  if (req.user.role !== "professor") {
    return res.status(403).json({
      message: "Only professors can create or update assignments",
    });
  }

  return next();
}

module.exports = { allowProfessorAssignmentManagement };
