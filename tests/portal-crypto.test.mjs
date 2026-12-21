import test from "node:test";
import assert from "node:assert/strict";
import { newPortalToken, normalizePortalToken, tokenDigest, memberBinding } from "../lib/portal-crypto.ts";

test("portal codes are high-entropy URL-safe tokens, distinct and stored only as digests",()=>{
 const tokens=Array.from({length:200},newPortalToken);
 assert.equal(new Set(tokens).size,200);
 for(const code of tokens){assert.equal(code.length,43);assert.equal(normalizePortalToken(code),code);assert.equal(tokenDigest(code).length,64);assert.notEqual(tokenDigest(code),code)}
});
test("reject malformed or guessed short codes",()=>{
 for(const bad of ["","1234","a".repeat(42),"a".repeat(44),"a".repeat(42)+"?"])assert.equal(normalizePortalToken(bad),null);
 assert.equal(normalizePortalToken(" "+ "a".repeat(43)+" "), "a".repeat(43));
});
test("binding is stable but changes when an ID is reused or identity changes",()=>{
 const member={sourceIndex:1,firstName:"Anëtar",lastName:"Test"};
 assert.equal(memberBinding(member),memberBinding({...member,firstName:" Anëtar "}));
 assert.notEqual(memberBinding(member),memberBinding({...member,sourceIndex:2}));
 assert.notEqual(memberBinding(member),memberBinding({...member,lastName:"Tjetër"}));
});
