import { NextResponse } from 'next/server';

function statusRes(status: number): string {
  const statusMessages: { [key: number]: string } = {

    200: 'Success',
    201: 'Created',
    202: 'Accepted',

    301: 'Moved Permanently',
    302: 'Found',

    400: 'Request not valid',
    401: 'Unauthorized',
    403: 'Forbidden',
    404: 'Not Found',
    405: 'Method Not Allowed',
    408: 'Request Timeout',
    429: 'Too Many Requests',

    500: 'Internal Server Error',
    501: 'Not Implemented',
    503: 'Service Unavailable',
    504: 'Gateway Timeout',
    511: 'Network Authentication Required'
  };

  return statusMessages[status] || statusMessages[500];
}

function response(
  body: {
    status: number;
    message?: string;
    errors?: string | string[];
    data?: {
      [key: string]: any;
    } | null;
  },
  init?: ResponseInit | {}
) {
  if (!body.message) {
    body.message = statusRes(body.status);
  }

  if (body.status >= 400) {
    if (body.message && !body.errors) body.errors = body.message;
    else body.errors = statusRes(body.status);
  }

  init = Object.assign({ status: body.status }, init);
  return NextResponse.json(body, init);
}

export default response;
