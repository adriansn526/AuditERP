export type SupplierConfig = {
  name: string;
  cui: string;
  iban: string;
  address?: string;
  logoPath?: string; // path under public/
};

const supplier: SupplierConfig = {
  name: 'IntraConstruct SRL',
  cui: 'RO00000000',
  iban: 'RO00BANK0000000000',
  address: 'București, România',
  // You can replace this with your real logo path placed in /public
  logoPath: '/file.svg',
};

export default supplier;
