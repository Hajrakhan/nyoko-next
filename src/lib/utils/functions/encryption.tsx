
export const encodeIds = (bookingId: string): string => {
  console.log(bookingId)
  const encoder = new TextEncoder();
const bytes = encoder.encode(bookingId);
console.log(bytes)
return Buffer.from(bytes)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    // const bytes = new TextEncoder().encode(bookingId);
    // return Buffer.from(bytes).toString('base64url');
  };
  
  export const decodeIds= (encodedBookingId: string): string => {
    const bytes = Buffer.from(encodedBookingId, 'base64url');

    return new TextDecoder().decode(bytes);

  };
  