// Minimal declaration to satisfy TypeScript in environments without @types/nodemailer
// This avoids editor red squiggles; real types can be added later.
declare module 'nodemailer' {
  type Transporter = {
    sendMail: (options: any) => Promise<any>;
  };
  export function createTransport(opts: any): Transporter;
  const _default: any;
  export default _default;
}
