export const penaltyReasons = ['Professor-o‘qituvchining dars jarayoni nazorati', 'Pedagogik etika va kasbiy muomala madaniyati', 'E-OTM platformasini yuritmaslik', 'Darsga kechikish', 'Ochiq dars', 'Dars mashg‘ulotini asossiz olib bormaslik', 'NB platformasi/LMS platformasi yuritilmasligi', 'Ustoz-shogirdlik faoliyatini o‘tkazmaganlik', 'NB platformasi yuritilmasligi', 'Oraliq nazoratni sifatsiz tashkil etish']
export const penaltyColumns = [...penaltyReasons.map(reason => ({ key: reason, title: reason === 'Ochiq dars' ? 'Ochiq dars (jarima)' : reason })), { key: 'other', title: 'Boshqa sabablar' }]
export function penaltyCount(items: { reason: string }[] | undefined, key: string) {
  return (items || []).filter(item => key === 'other' ? !penaltyReasons.includes(item.reason) : item.reason === key).length
}

export function penaltyPercent(items: { reason: string; percent?: number }[] | undefined, key?: string) {
  return (items || []).filter(item => !key || (key === 'other' ? !penaltyReasons.includes(item.reason) : item.reason === key)).reduce((sum, item) => sum + (item.percent ?? 1), 0)
}
