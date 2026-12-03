import {expect,it,vi} from 'vitest';
import {AdminClient} from '../src/api/client';
import type {Scope} from '../src/api/contracts';

const scope:Scope={environment:'dev',kind:'region',scope_id:'jp'};
const row={scope,node_id:'test-node',region_id:'jp',status:'online',policy_generation:'0',allocation:'unknown',output_writers:'3',output_limit:2,observed_at_unix:'1760000000'};
function fixture(value:unknown){
 const fetcher=vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify(value),{headers:{'Content-Type':'application/json'}}));return {api:new AdminClient(fetcher),fetcher};
}
it('retains an uncertain lease and the original selected region when capacity is lowered',async()=>{
 const {api,fetcher}=fixture(row);
 await expect(api.nodeCapacity(scope,'test-node')).resolves.toEqual(row);
 expect(fetcher.mock.calls[0][0]).toBe('/admin/v1/nodes/test-node/capacity?environment=dev&scope_kind=region&scope_id=jp');
});
it('rejects incorrect node or scope, customer metadata and invalid observation time',async()=>{
 for(const bad of [{...row,scope:{...scope,kind:'platform',scope_id:'platform'}},{...row,region_id:'us'},{...row,node_id:'foreign'},
  {...row,job_id:'private'},{...row,observed_at_unix:'9223372036854775807'},{...row,allocation:'available'}]){
  await expect(fixture(bad).api.nodeCapacity(scope,'test-node')).rejects.toThrow();
 }
});
