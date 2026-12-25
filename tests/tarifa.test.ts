import { describe, expect, it } from 'vitest';
import { calcularCobro, calcularTarifa, costoGasolinaPorKm, type DatosTarifa } from '@/lib/tarifa';

const costoPorKm = costoGasolinaPorKm({
  precio: 3.897,
  unidadPrecio: 'litro',
  consumo: 12,
  unidadConsumo: 'litros',
});

const ejemplo: DatosTarifa = {
  metaMensual: 3000,
  diasTrabajo: 20,
  comision: 15,
  costoPorKm,
  kmDia: 150,
  porcentajeRecogida: 30,
};

describe('costoGasolinaPorKm', () => {
  it('multiplica los litros por km por el precio del litro', () => {
    expect(costoPorKm).toBeCloseTo(0.46764, 5); // 0.12 × 3.897
  });

  it('da lo mismo en galones que en litros', () => {
    const enGalones = costoGasolinaPorKm({
      precio: 3.897 * 3.78541,
      unidadPrecio: 'galon',
      consumo: 12 / 3.78541,
      unidadConsumo: 'galones',
    });
    expect(enGalones).toBeCloseTo(costoPorKm, 10);
  });
});

describe('calcularTarifa', () => {
  it('calcula el ejemplo hecho a mano', () => {
    const tarifa = calcularTarifa(ejemplo);
    expect(tarifa.metaNetaDia).toBe(150); // 3000 / 20
    expect(tarifa.kmRecogida).toBe(45); // 30% de 150
    expect(tarifa.kmViaje).toBe(105); // 70% de 150
    expect(tarifa.gastoGasDia).toBeCloseTo(70.146, 3); // 0.46764 × 150
    expect(tarifa.ingresoBrutoDia).toBeCloseTo(258.995, 3); // (150 + 70.146) / 0.85
    expect(tarifa.precioKmTotal).toBeCloseTo(1.727, 3); // 258.995 / 150
    expect(tarifa.precioKmViaje).toBeCloseTo(2.306, 3); // (258.995 − 0.374 × 45) / 105
  });

  it.each<[string, Partial<DatosTarifa>]>([
    ['el ejemplo', {}],
    ['sin comisión', { comision: 0 }],
    ['sin recogida', { porcentajeRecogida: 0 }],
    ['más recogida que viaje', { porcentajeRecogida: 65 }],
    ['pocos km al día', { kmDia: 20 }],
  ])('cobrar esa tarifa deja exactamente la meta del mes: %s', (_caso, cambios) => {
    const datos = { ...ejemplo, ...cambios };
    const tarifa = calcularTarifa(datos);

    const cobradoAlDia =
      tarifa.precioKmViaje * tarifa.kmViaje + tarifa.precioKmRecogida * tarifa.kmRecogida;
    expect(cobradoAlDia).toBeCloseTo(tarifa.precioKmTotal * datos.kmDia, 8);

    const netoAlDia = cobradoAlDia * (1 - datos.comision / 100) - tarifa.gastoGasDia;
    expect(netoAlDia * datos.diasTrabajo).toBeCloseTo(datos.metaMensual, 6);
  });

  it.each<[string, Partial<DatosTarifa>]>([
    ['falta la meta', { metaMensual: 0 }],
    ['faltan los km del día', { kmDia: 0 }],
    ['falta la gasolina', { costoPorKm: 0 }],
    ['falta el porcentaje', { porcentajeRecogida: NaN }],
    ['todo es recogida', { porcentajeRecogida: 100 }],
    ['el porcentaje es negativo', { porcentajeRecogida: -5 }],
    ['la comisión es del 100%', { comision: 100 }],
  ])('no inventa una tarifa si %s', (_caso, cambios) => {
    expect(calcularTarifa({ ...ejemplo, ...cambios }).precioKmTotal).toBeNaN();
  });
});

describe('calcularCobro', () => {
  it('suma la ganancia al gasto de gasolina de todo el recorrido', () => {
    const cobro = calcularCobro({ costoPorKm, kmRecogida: 5, kmViaje: 10, ganancia: 200 });
    expect(cobro.gasolina).toBeCloseTo(7.0146, 4); // 0.46764 × 15
    expect(cobro.montoGanancia).toBeCloseTo(14.0292, 4);
    expect(cobro.total).toBeCloseTo(21.0438, 4);
  });

  it('con la ganancia equivalente cobra la tarifa de la calculadora', () => {
    const { gananciaEquivalente, precioKmTotal } = calcularTarifa(ejemplo);
    const cobro = calcularCobro({ costoPorKm, kmRecogida: 5, kmViaje: 10, ganancia: gananciaEquivalente });
    expect(cobro.total).toBeCloseTo(precioKmTotal * 15, 8);
  });
});
