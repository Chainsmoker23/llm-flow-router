export const normalizeResponse = async (handler) => {
  try {
    return await handler;
  } catch (err) {
    throw { error: err.message };
  }
};