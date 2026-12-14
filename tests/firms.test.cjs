const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { handler } = require('../netlify/functions/firms.js');

const header = 'latitude,longitude,frp,acq_date,acq_time';
const fresh = header + '\r\n27.6,85.3,22,2026-12-14,0400\r\n';
const stale = header + '\n27.6,85.3,22,2026-12-10,0400';
const fixedNow = Date.parse('2026-12-14T05:00:00Z');
const html = fs.readFileSync(require('node:path').join(__dirname, '../index.html'), 'utf8');
const script = html.slice(html.indexOf('var COL='), html.indexOf('setInterval(function(){loadFIRMS();tick();}'));

test('server validates responses and uses NOAA-21 with a server-only key', async t => {
  const get = { httpMethod: 'GET' };
  const saved = process.env.FIRMS_MAP_KEY;
  const originalFetch = global.fetch;
  t.after(() => {
    if (saved === undefined) delete process.env.FIRMS_MAP_KEY;
    else process.env.FIRMS_MAP_KEY = saved;
    global.fetch = originalFetch;
  });
  delete process.env.FIRMS_MAP_KEY;
  global.fetch = () => assert.fail('must not call NASA without a key');
  assert.equal((await handler(get)).statusCode, 503);
  assert.equal((await handler({httpMethod:'POST'})).statusCode, 405);
  process.env.FIRMS_MAP_KEY = 'fixture-only';
  for (const [payload, ok, status] of [[fresh,true,200],[header,true,200],['<html>error',true,502],['quota exceeded',true,502],[fresh,false,502]]) {
    global.fetch = async url => {
      assert.match(url, /fixture-only\/VIIRS_NOAA21_NRT\/NPL\/7$/);
      return {ok,text:async()=>payload};
    };
    const result = await handler(get);
    assert.equal(result.statusCode,status);
    assert.equal(result.body,status===200?payload:'Live data unavailable');
  }
  global.fetch = async()=>{throw new Error('simulated timeout');};
  assert.equal((await handler(get)).statusCode,502);
});

test('map clears old markers and never fills live PM2.5 or risk from the fire feed', async () => {
  assert.match(html,/id="s-risk">—/);
  const els = new Map();
  const markers = [];
  const layer = {addTo(){return this;},clearLayers(){markers.length=0;}};
  let body = fresh, responding = true;
  const ctx = vm.createContext({
    map:{}, AbortController, setTimeout, clearTimeout,
    Date: class extends Date { static now(){return fixedNow;} },
    document:{getElementById(id){if(!els.has(id))els.set(id,{style:{}});return els.get(id);}},
    L:{layerGroup:()=>layer,circleMarker:()=>({addTo(){markers.push(1);return this;},bindPopup(){}})},
    fetch:async url=>{
      assert.equal(url,'/.netlify/functions/firms');
      return {ok:responding,text:async()=>body};
    }
  });
  vm.runInContext(script,ctx);
  const read = id=>els.get(id).textContent;
  await ctx.loadFIRMS();
  assert.equal(markers.length,1);
  assert.equal(read('s-fires'),1);
  assert.match(read('map-notice'),/Latest detection: Mon, 14 Dec 2026 04:00:00 GMT/);
  await ctx.loadFIRMS();
  assert.equal(markers.length,1,'refresh must not duplicate markers');
  for (const [payload, ok, message] of [
    [header,true,/coverage could not be verified/],
    [stale,true,/older than 72 hours/],
    ['<html>',true,/Live data unavailable/],
    [header+'\n27,85,13,2026-12-14,2460',true,/Live data unavailable/],
    [fresh,false,/Live data unavailable/],
  ]) {
    body=payload;responding=ok;
    await ctx.loadFIRMS();
    assert.match(read('map-notice'),message);
    assert.equal(markers.length,0);
    for (const id of ['s-fires','s-pm25','s-risk']) assert.equal(read(id),'—');
  }
});

test('full HTML initializes the map, charts and unavailable state', async () => {
  const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)]
    .map(match=>match[1]).filter(s=>s.trim());
  assert.equal(scripts.length,1,'complete inline script, including its closing tag');
  const els = new Map();
  let drawnCharts = 0;
  const newEl = ()=>({style:{},getContext(){return {};},appendChild(){},querySelector(){return newEl();}});
  const chart = function(){drawnCharts++;};
  chart.defaults = {font:{}};
  let resolveResponse;
  const ctx = vm.createContext({
    Chart:chart, AbortController, setTimeout, clearTimeout, setInterval:()=>{},
    document:{
      createElement:newEl,
      getElementById(id){if(!els.has(id))els.set(id,newEl());return els.get(id);}
    },
    L:{
      map:()=>({}),tileLayer:()=>({addTo(){}}),
      layerGroup:()=>({addTo(){return this;},clearLayers(){}})
    },
    fetch:()=>new Promise(resolve=>{resolveResponse=resolve;})
  });
  vm.runInContext(scripts[0],ctx);
  assert.equal(drawnCharts,4);
  assert.match(els.get('map-notice').textContent,/Checking NASA FIRMS/);
  resolveResponse({ok:false});
  await new Promise(resolve=>setImmediate(resolve));
  assert.match(els.get('map-notice').textContent,/Live data unavailable/);
  for(const id of ['s-fires','s-risk','s-pm25']) assert.equal(els.get(id).textContent,'—');
});
