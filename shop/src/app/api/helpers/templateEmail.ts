import { MAIN_URL } from '@/configs/site.config';

const templateDefault = (message: string) => {
  const html = `
  <!DOCTYPE html>
<html lang="vi">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  </head>

  <body
    style="
      font-family: 'Arial', sans-serif;
      font-size: 16px;
      line-height: 1.6;
      color: #fefefe !important;
      background-color: #333 !important;
      margin: 0;
      padding: 0;
    ">
   
  </body>
</html>
  `;

  let template = html.replaceAll('{{URL}}', MAIN_URL as string);
  template = template.replaceAll('{{message}}', message);
  return template;
};

export const generateMessage = (
  message: string,
  subject: string
  //  params?: any
) => {
  let template;
  switch (subject) {
    default:
      template = templateDefault(message);
      break;
  }
  return template;
};

export const generateSubject = (
  subject: string
  // message: string,
  // params?: any
) => {
  let generate = subject;
  switch (subject) {
    default:
      generate = 'Cảm ơn bạn đã để lại lời nhắn!';
      break;
  }
  return generate;
};
