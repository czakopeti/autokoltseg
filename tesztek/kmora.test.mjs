// Km-óra ellenőrző: beolvasás és ítélet, kézzel ellenőrzött esetekkel
import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../forras/js/szamitas.mjs';

test('beolvasás: különféle dátum- és számformák, fejléc kihagyva', () => {
  const { sorok, hibasak } = S.kmSorokBeolvas('Dátum\tKm\n2018.12.21\t281 546 km\n2016-12-09; 359550\n2014. 12. 19. 335.245 km\nvalami 12\n');
  assert.deepEqual(sorok, [{ datum: '2018-12-21', km: 281546 }, { datum: '2016-12-09', km: 359550 }, { datum: '2014-12-19', km: 335245 }]);
  assert.deepEqual(hibasak, [5]);
});

test('visszatekerés: a Telex-példa (359 550 km után 281 546 km)', () => {
  const { sorok } = S.kmSorokBeolvas('2012.12.19 305678\n2014.12.19 335245\n2016.12.09 359550\n2018.12.21 281546');
  const r = S.kmEllenorzes({ sorok, ma: '2026-12-15' });
  assert.equal(r.itelet, 'visszatekert');
  assert.equal(r.visszaesesek.length, 1);
  assert.equal(r.visszaesesek[0].kulonbseg, 78004);
  assert.equal(r.max, 359550);
});

test('rendben lévő autó, évi átlag és mára becsült óraállás', () => {
  const r = S.kmEllenorzes({ sorok: [{ datum: '2020-06-01', km: 40000 }, { datum: '2022-06-01', km: 70000 }, { datum: '2024-06-01', km: 100000 }], hirdetett: 128000, ma: '2026-06-01' });
  assert.equal(r.itelet, 'rendben');
  assert.ok(Math.abs(r.eviAtlag - 15000) < 20);
  assert.ok(Math.abs(r.becsult - 130000) < 100);
});

test('gyanús: a hirdetett km jóval kevesebb a becsültnél, de nem kevesebb a rögzítettnél', () => {
  const r = S.kmEllenorzes({ sorok: [{ datum: '2020-06-01', km: 40000 }, { datum: '2024-06-01', km: 100000 }], hirdetett: 101000, ma: '2026-06-01' });
  assert.equal(r.itelet, 'gyanus');
});

test('a hirdetett km a legutóbb rögzített alatt van: visszatekerték', () => {
  const r = S.kmEllenorzes({ sorok: [{ datum: '2020-06-01', km: 40000 }, { datum: '2024-06-01', km: 100000 }], hirdetett: 90000, ma: '2026-06-01' });
  assert.equal(r.itelet, 'visszatekert');
  assert.equal(r.hirdetettAlatt, 10000);
});

test('egy bejegyzéssel nem lehet ítéletet mondani', () => {
  assert.ok(S.kmEllenorzes({ sorok: [{ datum: '2020-06-01', km: 40000 }] }).hiba);
});
