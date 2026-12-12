// send consistent json error response
export const errorHandler = (err, req, res, next) => {
  console.error('Unhandled error:', err)

  const status = err.status || err.statusCode || 500

  res.status(status).json({
    message: status === 500 ? 'Something went wrong' : err.message,
  })
}
