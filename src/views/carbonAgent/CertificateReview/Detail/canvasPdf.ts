/** 将证书画布封装为单页 A4 PDF，不依赖服务端二次绘制。 */
export const canvasToPdfFile = (
  canvas: HTMLCanvasElement,
  fileName: string,
) => {
  const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.96);
  const jpegBinary = window.atob(jpegDataUrl.split(',')[1]);
  const jpegBytes = new Uint8Array(jpegBinary.length);
  for (let index = 0; index < jpegBinary.length; index += 1) {
    jpegBytes[index] = jpegBinary.charCodeAt(index);
  }

  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let byteLength = 0;
  const appendBytes = (bytes: Uint8Array) => {
    chunks.push(bytes);
    byteLength += bytes.length;
  };
  const appendText = (value: string) => appendBytes(encoder.encode(value));
  const beginObject = (number: number) => {
    offsets[number] = byteLength;
    appendText(`${number} 0 obj\n`);
  };

  appendText('%PDF-1.4\n%Carbonstop\n');
  beginObject(1);
  appendText('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  beginObject(2);
  appendText('<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
  beginObject(3);
  appendText(
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] ' +
      '/Resources << /XObject << /Certificate 4 0 R >> >> ' +
      '/Contents 5 0 R >>\nendobj\n',
  );
  beginObject(4);
  appendText(
    `<< /Type /XObject /Subtype /Image /Width ${canvas.width} ` +
      `/Height ${canvas.height} /ColorSpace /DeviceRGB ` +
      `/BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`,
  );
  appendBytes(jpegBytes);
  appendText('\nendstream\nendobj\n');
  const content = 'q\n595 0 0 842 0 0 cm\n/Certificate Do\nQ\n';
  beginObject(5);
  appendText(`<< /Length ${encoder.encode(content).length} >>\nstream\n`);
  appendText(content);
  appendText('endstream\nendobj\n');

  const xrefOffset = byteLength;
  appendText('xref\n0 6\n0000000000 65535 f \n');
  for (let objectNumber = 1; objectNumber <= 5; objectNumber += 1) {
    appendText(`${String(offsets[objectNumber]).padStart(10, '0')} 00000 n \n`);
  }
  appendText(
    `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`,
  );

  return new File(chunks, fileName, { type: 'application/pdf' });
};
