export type ModelGroup = 'Jendela' | 'Pintu' | 'Bentuk'
export type ModelShape = 'circle' | 'arch' | 'half' | 'oval' | 'rect' | 'gothic' | 'segmental' | 'capsule'
export type ModelOpening = 'fixed' | 'swing' | 'slide' | 'pivot' | 'awning' | 'fold'
export type ModelLayout = 'single' | 'double' | 'triple' | 'quad' | 'grid' | 'transom' | 'lower' | 'louver' | 'panel' | 'bay' | 'arch-transom' | 'frame' | 'fan-double' | 'gothic-double' | 'capsule-fan' | 'circle-double'
export type AluminiumModel = {
  id: string; name: string; group: ModelGroup; shape: ModelShape
  opening: ModelOpening; layout: ModelLayout; width: number; height: number
}

type Entry = [string, ModelShape, ModelOpening, ModelLayout, number, number]
const windows: Entry[] = [
  ['Bulat kaca mati','circle','fixed','single',800,800],
  ['Lengkung kaca mati','arch','fixed','single',900,1200],
  ['Setengah lingkaran','half','fixed','single',1000,500],
  ['Oval kaca mati','oval','fixed','single',1000,700],
  ['Casement ayun samping','rect','swing','single',700,1100],
  ['Pivot lingkaran','circle','pivot','single',900,900],
  ['Casement ganda kupu-kupu','rect','swing','double',1400,1100],
  ['Awning jungkit atas','rect','awning','single',1000,600],
  ['Sliding geser 2 daun','rect','slide','double',1400,1100],
  ['Sliding 3 panel panorama','rect','slide','triple',2100,1200],
  ['Bovenlight ventilasi atas','rect','awning','single',1000,400],
  ['Casement + fixed bawah','rect','swing','lower',800,1600],
  ['Arch lengkung atas','arch','swing','single',900,1400],
  ['Grid mullion 3 × 3','rect','fixed','grid',1200,1500],
  ['Bay window sudut','rect','fixed','bay',1800,1200],
  ['Jalousie kisi kaca','rect','awning','louver',800,1100],
  ['Pivot jendela lebar','rect','pivot','single',1500,1100],
  ['Arch jendela kaca mati','arch','fixed','transom',1200,1700],
  ['Jendela arch kipas 2 daun kisi','arch','swing','fan-double',1100,2000],
  ['Jendela gothic 2 daun','gothic','swing','gothic-double',1000,1600],
  ['Jendela oval kapsul kipas','capsule','swing','capsule-fan',700,1600],
  ['Jendela bulat 2 daun kisi','circle','swing','circle-double',1000,1000],
]
const doors: Entry[] = [
  ['Pintu lengkung satu daun','arch','swing','single',900,2100],
  ['Pintu sliding 2 daun','rect','slide','double',1800,2100],
  ['Pintu lengkung pivot','arch','pivot','single',1000,2300],
  ['Pintu swing tunggal','rect','swing','single',900,2100],
  ['Pintu swing ganda','rect','swing','double',1600,2100],
  ['Pintu lipat 3 daun','rect','fold','triple',2400,2100],
  ['Pintu lipat 4 daun','rect','fold','quad',3200,2100],
  ['Pintu pivot utama tinggi','rect','pivot','single',1200,2600],
  ['Pintu kaca slim','rect','swing','single',900,2100],
  ['Pintu panel spandrel','rect','swing','panel',900,2100],
  ['Pintu kamar mandi louver','rect','swing','louver',750,2000],
  ['Pintu arch dua daun','arch','swing','double',1600,2300],
  ['Pintu swing ganda arch','arch','swing','double',1800,2400],
  ['Pintu arch empat daun','arch','fold','quad',3000,2500],
  ['Pintu swing + arch atas kisi','arch','swing','arch-transom',1600,2500],
]
const curves: Entry[] = [
  ['Arch bulat atas','arch','fixed','frame',1200,1800],
  ['Segmental arch','segmental','fixed','frame',1400,1800],
  ['Gothic arch','gothic','fixed','frame',1200,2000],
  ['Bulat','circle','fixed','frame',900,900],
  ['Oval elips','oval','fixed','frame',1200,800],
  ['Oval capsule','capsule','fixed','frame',800,1400],
  ['Kusen lengkung custom','arch','fixed','frame',1500,2000],
]
function entries(list: Entry[], group: ModelGroup, prefix: string): AluminiumModel[] {
  return list.map(([name,shape,opening,layout,width,height], i) => ({
    id: prefix + '-' + String(i+1).padStart(2,'0'), name, group, shape, opening, layout, width, height,
  }))
}
export const aluminiumModels = [
  ...entries(windows,'Jendela','JND'), ...entries(doors,'Pintu','PNT'), ...entries(curves,'Bentuk','BNT'),
]
