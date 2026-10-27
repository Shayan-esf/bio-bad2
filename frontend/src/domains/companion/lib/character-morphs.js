/**
 * Character visual shape morphs based on selected mascot name
 */
export function getCharacterMorph(name = 'فندق') {
  const clean = String(name || '').trim()

  switch (clean) {
    case 'گردولک':
      return {
        id: 'gordolak',
        nameFa: 'گردولک',
        scaleX: 1.15,
        scaleY: 0.94,
        cheeks: true,
        cheekColor: '#F472B6',
        cheekOpacity: 0.5,
        accessory: 'none',
        tag: 'گرد، تپل و بغلی با گونه‌های سرخ',
      }
    case 'لوبیا':
      return {
        id: 'loobia',
        nameFa: 'لوبیا',
        scaleX: 0.86,
        scaleY: 1.15,
        cheeks: false,
        accessory: 'none',
        tag: 'کشیده، لاغر و قدی با فرم لوبیایی',
      }
    case 'نخودی':
      return {
        id: 'nokhodi',
        nameFa: 'نخودی',
        scaleX: 0.88,
        scaleY: 0.88,
        bigEyes: true,
        cheeks: true,
        cheekColor: '#FB7185',
        cheekOpacity: 0.55,
        accessory: 'none',
        tag: 'فسقلی، مینیاتوری با چشمان فوق‌کیوت',
      }
    case 'بادوم':
      return {
        id: 'badoom',
        nameFa: 'بادوم',
        scaleX: 0.92,
        scaleY: 1.08,
        pointyHead: true,
        cheeks: false,
        accessory: 'none',
        tag: 'نوک‌تیز و مخروطی مثل بادام',
      }
    case 'تپلچه':
      return {
        id: 'topolche',
        nameFa: 'تپلچه',
        scaleX: 1.22,
        scaleY: 0.92,
        cheeks: true,
        cheekColor: '#F43F5E',
        cheekOpacity: 0.65,
        accessory: 'none',
        tag: 'فوق‌العاده تپل با لپ‌های تپلچه',
      }
    case 'فلفلی':
      return {
        id: 'felfeli',
        nameFa: 'فلفلی',
        scaleX: 0.96,
        scaleY: 1.04,
        cheeks: true,
        cheekColor: '#EF4444',
        cheekOpacity: 0.5,
        accessory: 'sprout',
        tag: 'پرشور و شیطون با جوانه فلفلی روی سر',
      }
    case 'پسته':
      return {
        id: 'pesteh',
        nameFa: 'پسته',
        scaleX: 1.06,
        scaleY: 0.98,
        cheeks: true,
        cheekColor: '#10B981',
        cheekOpacity: 0.35,
        accessory: 'pistachio_cap',
        tag: 'خندان با کلاه پوست پسته خندان',
      }
    case 'سیمبا':
      return {
        id: 'simba',
        nameFa: 'سیمبا',
        scaleX: 1.06,
        scaleY: 1.02,
        cheeks: true,
        cheekColor: '#F59E0B',
        cheekOpacity: 0.45,
        accessory: 'lion_ears',
        tag: 'شیر شجاع با گوش‌های گرد شیر شاه',
      }
    case 'تایتان':
      return {
        id: 'titan',
        nameFa: 'تایتان',
        scaleX: 1.14,
        scaleY: 1.06,
        cheeks: false,
        accessory: 'headband',
        tag: 'هیکلی و ورزشکار با هدبند قهرمانی',
      }
    case 'فندق':
    default:
      return {
        id: 'fandogh',
        nameFa: 'فندق',
        scaleX: 1.0,
        scaleY: 1.0,
        cheeks: true,
        cheekColor: '#F472B6',
        cheekOpacity: 0.35,
        accessory: 'none',
        tag: 'گرد، صمیمی و کیوت کلاسیک',
      }
  }
}
