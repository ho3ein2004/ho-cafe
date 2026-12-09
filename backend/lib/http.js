"use strict";

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
    this.expose = true;
  }
}

// خطاهای async را به error handler اکسپرس می‌رساند (سازگار با Express 4 و 5).
const wrap = (handler) => (req, res, next) => {
  try {
    Promise.resolve(handler(req, res, next)).catch(next);
  } catch (error) {
    next(error);
  }
};

module.exports = { HttpError, wrap };
