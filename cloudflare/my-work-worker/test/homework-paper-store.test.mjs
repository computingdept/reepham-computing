import test from 'node:test';
import assert from 'node:assert/strict';
import {validJpeg,PHOTO_MAX,PHOTO_COUNT} from '../src/homework-paper-store.mjs';
test('bounded JPEG header/trailer validation rejects arbitrary files and over-limit data',()=>{
 const sample='/9j/4AAKAQIDBAUGB//Z';
 assert.equal(validJpeg(sample),true);
 for(const x of ['',null,'data:image/svg+xml;base64,AAAA','bm90IGFuIGltYWdl','A'.repeat(PHOTO_MAX+4),sample.slice(0,-4)])assert.equal(validJpeg(x),false);
 assert.equal(PHOTO_COUNT,8);
});
