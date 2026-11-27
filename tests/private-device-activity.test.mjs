import test from 'node:test';
import assert from 'node:assert/strict';
import {createPrivateDeviceActivity} from '../src/private-device-activity.mjs';

test('device activity is off by default, profile-scoped, pruned and independently erasable',()=>{
 const first='11111111-1111-4111-8111-111111111111';
 const second='22222222-2222-4222-8222-222222222222';
 const data=new Map();
 const storage={getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)};
 let time=1_800_000_000_000;
 const history=createPrivateDeviceActivity({storage,now:()=>time});
 assert.equal(history.record(first,'searches'),false);
 assert.equal(data.size,0);
 assert.equal(history.configure(first,'searches',{enabled:true,retentionDays:1}),true);
 assert.equal(history.record(first,'searches'),true);
 assert.equal(history.record(first,'views'),false);
 assert.equal(history.read(second).searches.enabled,false);
 assert.equal(history.configure(first,'views',{enabled:true,retentionDays:7}),true);
 assert.equal(history.record(first,'views'),true);
 time+=86400000;
 assert.deepEqual(history.read(first).searches.times,[]);
 assert.equal(history.read(first).views.times.length,1);
 assert.equal(history.clear(first,'views'),true);
 assert.deepEqual(history.read(first).views.times,[]);
 assert.equal(history.configure(first,'searches',{enabled:false,retentionDays:7}),true);
 assert.equal(history.record(first,'searches'),false);
 assert.equal(createPrivateDeviceActivity({}).read(first),null);
});
