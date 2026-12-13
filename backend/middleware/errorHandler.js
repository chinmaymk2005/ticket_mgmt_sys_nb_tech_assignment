// send consistent json error response
export const errorHandler = (err, req, res, next) => {
  console.error('Unhandled error:', err)

  // mongoose validation failures are client errors
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: err.message })
  }

  // mongoose cast failures (e.g. malformed object id) are not found
  if (err.name === 'CastError') {
    return res.status(404).json({ message: 'Resource not found' })
  }

  // malformed JSON body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON body' })
  }

  const status = err.status || err.statusCode || 500

  res.status(status).json({
    message: status === 500 ? 'Something went wrong' : err.message,
  })
}
