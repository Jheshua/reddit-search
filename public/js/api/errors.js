// Errors carry a translation key so the message can be re-translated later
export class AppError extends Error {
  constructor(key, params) {
    super(key);
    this.key = key;
    this.params = params;
  }
}
