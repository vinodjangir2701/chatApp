// ================= SUCCESS RESPONSES =================

// 200 OK GET 
const sendSuccess = (res, message = "Get data successfully", data = {}, meta = {}) => {
  return res.status(200).json({
    success: true,
    message,
    data,
    meta
  });
};

// 201 Created POST
const sendCreated = (res, message = "Created successfully", data = {}) => {
  return res.status(201).json({
    success: true,
    message,
    data
  });
};

// 200 Updated PATCH/PUT
const sendUpdated = (res, message = " updated successfully", data = {}) => {
  return res.status(200).json({
    success: true,
    message,
    data,
  });
};

// 204 No Content (delete)
const sendNoContent = (res, message = "Deleted successfully") => {
  return res.status(200).json({
    success: true,
    message,
  });
};



// ================= ERROR RESPONSES =================

// 400 Bad Request
const sendBadRequest = (res, message = "Bad request") => {
  return res.status(400).json({
    success: false,
    message,
  });
};

// 401 Unauthorized
const sendUnauthorized = (res, message = "Unauthorized access") => {
  return res.status(401).json({
    success: false,
    message,
  });
};

// 403 Forbidden
const sendForbidden = (res, message = "Forbidden") => {
  return res.status(403).json({
    success: false,
    message,
  });
};

// 404 Not Found
const sendNotFound = (res, message = "Resource not found") => {
  return res.status(404).json({
    success: false,
    message,
  });
};

// 409 Conflict (duplicate data)
const sendConflict = (res, message = "Data already exists") => {
  return res.status(409).json({
    success: false,
    message,
  });
};

// 422 Validation Error
const sendValidationError = (res, message = "Validation failed", errors = []) => {
  return res.status(422).json({
    success: false,
    message,
    errors,
  });
};

// 500 Server Error
const sendServerError = (res, message = "Internal server error", error = null) => {
  return res.status(500).json({
    success: false,
    message,
    error,
  });
};


export { sendSuccess, sendCreated, sendUpdated, sendNoContent, sendBadRequest, sendUnauthorized, sendForbidden, sendNotFound, sendConflict, sendValidationError, sendServerError };