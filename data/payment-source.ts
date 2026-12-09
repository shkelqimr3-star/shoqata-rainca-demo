// Payment data supplied by Shoqata Rainca (original Swiss QR invoice and 02.04.2024 TWINT notice).
// The Swiss QR invoice was decoded and the IBAN checksum verified.
// Bank identifier 09000 and BIC from https://www.postfinance.ch/de/support/konten/bic-swift-code.html
export const paymentSource = {
  beneficiary:"Shoqata Rainca",
  address:"8000 Zürich, Zvicër",
  iban:"CH28 0900 0000 8579 6173 2",
  bankName:"PostFinance AG",
  bic:"POFICHBEXXX",
  bankAddress:"Mingerstrasse 20, 3030 Bern, Zvicër",
  membershipAmount:100,
  membershipInvoice:"/pagesat/anetaresia-qr.jpeg",
  twintQr:"/pagesat/twint-donacion.jpeg",
  twintUrl:"https://donate.raisenow.io/gydtb",
  twintNoticeDate:"02.04.2024"
} as const;
export type PaymentBank = {beneficiary:string; address:string|null; iban:string; bankName:string|null; bic:string|null; bankAddress:string|null; originalInvoice:boolean;};
export function publicPaymentBank(settings:{associationName?:string|null;iban?:string|null;bankName?:string|null;bic?:string|null}):PaymentBank {
  const given=settings.iban?.trim();
  const originalInvoice=!given || given.replace(/\s/g,"").toUpperCase()===paymentSource.iban.replace(/\s/g,"");
  return {
    beneficiary: originalInvoice ? paymentSource.beneficiary : settings.associationName || paymentSource.beneficiary,
    address: originalInvoice ? paymentSource.address : null,
    iban: originalInvoice ? paymentSource.iban : given!,
    bankName: originalInvoice ? paymentSource.bankName : settings.bankName || null,
    bic: originalInvoice ? paymentSource.bic : settings.bic || null,
    bankAddress: originalInvoice ? paymentSource.bankAddress : null,
    originalInvoice
  };
}
