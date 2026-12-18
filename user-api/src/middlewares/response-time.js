// App-level middleware: add X-Response-Time just before Express sends the headers.
// Headers must be set before they are flushed, so we hook res.writeHead.
export function responseTime(req, res, next) {
  const start = process.hrtime.bigint();
  const writeHead = res.writeHead;

  res.writeHead = function (statusCode, ...args) {
    if (!res.headersSent) {
      const ms = Number(process.hrtime.bigint() - start) / 1e6;
      res.setHeader('X-Response-Time', `${ms.toFixed(2)}ms`);
    }
    return writeHead.call(this, statusCode, ...args);
  };

  next();
}
