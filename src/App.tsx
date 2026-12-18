/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Search,
  Monitor,
  LayoutGrid,
  ChevronDown,
  ChevronUp,
  Settings,
  HelpCircle,
  ArrowLeft,
  Clock,
  Trash2,
  X,
  ArrowUpDown,
  Download,
  ExternalLink,
  Folder,
  Server,
  Network,
} from 'lucide-react';

interface TreeNode {
  id: string;
  name: string;
  type: 'controller' | 'category' | 'group' | 'probe' | 'interface';
  selected?: boolean;
  expanded?: boolean;
  children?: TreeNode[];
  // Metadata for search results table
  ip?: string;
  link?: string;
  totalFlow?: string;
  speed?: string;
  packetCount?: number;
  avgPacketRate?: string;
  networkLatency?: string;
  serverRespTime?: string;
  status?: string;
  startTime?: string;
  lastUpdated?: string;
  site?: string;
  controllerName?: string;
  displayName?: string;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'host' | 'ip' | 'tcp' | 'udp'>('host');
  const session=activeTab==='tcp'||activeTab==='udp'
  const initial={draft:['172.17.3.87','','',''],query:['172.17.3.87','','',''],error:''}
  const [filters,updateFilters]=useState({tcp:initial,udp:initial})
  const protocol=activeTab==='udp'?'udp':'tcp'
  const {draft,query,error}=filters[protocol]
  function change(patch:Partial<typeof initial>,key=protocol){
    updateFilters(prev=>({...prev,[key]:{...prev[key],...patch}}))
  }
  const setDraft=(draft:string[])=>change({draft})
  const setQuery=(query:string[])=>change({query})
  const setError=(error:string)=>change({error})
  function submit(){
    setIsDropdownOpen(false)
    const q=draft.map(v=>v.trim())
    const bad=q.findIndex((v,i)=>v && (i%2 ? !/^\d{1,5}$/.test(v)||Number(v)>65535 : v.split('.').length!==4||v.split('.').some(p=>!/^\d{1,3}$/.test(p)||Number(p)>255)))
    setError(bad<0?'':fields[bad]+(bad%2?'请输入 0–65535 的整数':'请输入有效的 IPv4 地址'))
    if(bad<0){setQuery(q);remember(q)}
  }
  const [searchVal, setSearchVal] = useState('172.17.3.2');
  type Entry={tab:typeof activeTab,q:string[],ids?:string[],ctrl?:string}
  const storageKey='cms10265.history.v1'
  const [history,setHistory]=useState<Entry[]>(()=>{
    try{const saved=JSON.parse(localStorage.getItem(storageKey)||'null');if(Array.isArray(saved))return saved}catch{}
    return [{tab:'host',q:['172.17.3.2']}]
  })
  useEffect(()=>{try{localStorage.setItem(storageKey,JSON.stringify(history))}catch{}},[history])
  function remember(q:string[]){
    const ids=selected.map(o=>o.id)
    const item={tab:activeTab,q,ids,ctrl:currentResultCtrl?.id}
    setHistory(prev=>[item,...prev.filter(h=>h.tab!==activeTab||h.q.join('|')!==q.join('|')||(h.ids&&h.ids.join()!==ids.join()))])
  }
  function replay(h:Entry){
    setActiveTab(h.tab);setError('');setIsDropdownOpen(false)
    if(h.q.length===4){change({query:h.q,draft:h.q,error:''},h.tab==='udp'?'udp':'tcp')}else setSearchVal(h.q[0])
    if(h.ids){
      const restore=(nodes:TreeNode[]):TreeNode[]=>nodes.map(o=>({...o,selected:h.ids!.includes(o.id),children:o.children&&restore(o.children)}))
      setAnalysisTree(restore);setControllerTree(restore);setProbeTree(restore)
      setDropdownTab(allProbeLeaves.some(o=>h.ids!.includes(o.id))?'probeGroup':allCtrlLeaves.some(o=>h.ids!.includes(o.id))?'controller':'analysisGroup')
    }
    if(h.ctrl)setActiveResultCtrlId(h.ctrl)
  }
  // Dropdown open/close state
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Top Tabs inside the Dropdown: 'analysisGroup' (分析组) | 'controller' (中控) | 'probeGroup' (探针分析)
  const [dropdownTab, setDropdownTab] = useState<'analysisGroup' | 'controller' | 'probeGroup'>('analysisGroup');

  // =========================================================================
  // Tab 1: 分析组 - 纵向树形结构 (按照原有逻辑层级：中控 -> 接口/VLAN分析组 -> 具名分析组)
  // =========================================================================
  const [analysisTree, setAnalysisTree] = useState<TreeNode[]>([
    {
      id: 'tree-ctrl-1',
      name: '中控1 (德胜DC)',
      type: 'controller',
      expanded: true,
      children: [
        {
          id: 'c1-cat-interface',
          name: '接口分析组',
          type: 'category',
          expanded: true,
          children: [
            {
              id: 'c1-int-1',
              name: '德胜DC-P1到上海总部DC-P1',
              type: 'group',
              selected: true,
              ip: '172.17.3.2',
              link: 'Core Switch(V1003)',
              totalFlow: '13.11 MB',
              speed: '366.59 Kbps',
              packetCount: 33517,
              avgPacketRate: '111.72 pps',
              networkLatency: '4.09 ms',
              serverRespTime: '50.09 ms',
              status: '活跃',
              startTime: '2026-11-04 09:35:32.144030',
              lastUpdated: '2026-11-04 17:05:59.991396',
              site: 'Server172.17',
              controllerName: '中控1 (德胜DC)',
            },
            {
              id: 'c1-int-2',
              name: '德胜DC-P1到西安主中心DC-P1',
              type: 'group',
              selected: true,
              ip: '172.17.3.2',
              link: 'Business Zone 1(V1002)',
              totalFlow: '5.44 MB',
              speed: '152.01 Kbps',
              packetCount: 7194,
              avgPacketRate: '23.98 pps',
              networkLatency: '480.85 us',
              serverRespTime: '7.10 ms',
              status: '活跃',
              startTime: '2026-11-04 09:35:36.103100',
              lastUpdated: '2026-11-04 17:05:30.350960',
              site: 'Server172.17',
              controllerName: '中控1 (德胜DC)',
            },
            {
              id: 'c1-int-3',
              name: '稻香湖DC-P2到张江DC-P1',
              type: 'group',
              selected: true,
              ip: '172.17.3.2',
              link: 'Business Zone 2(V1004)',
              totalFlow: '4.90 MB',
              speed: '137.08 Kbps',
              packetCount: 9988,
              avgPacketRate: '33.29 pps',
              networkLatency: '4.16 ms',
              serverRespTime: '13.57 ms',
              status: '活跃',
              startTime: '2026-11-04 09:35:36.103985',
              lastUpdated: '2026-11-04 17:05:59.991397',
              site: 'Server172.17',
              controllerName: '中控1 (德胜DC)',
            },
            {
              id: 'c1-int-4',
              name: '稻香湖DC-P2到西安转接中心DC-P1',
              type: 'group',
              selected: true,
              ip: '172.17.3.2',
              link: 'Link LB(V1005)',
              totalFlow: '4.85 MB',
              speed: '135.55 Kbps',
              packetCount: 9944,
              avgPacketRate: '33.15 pps',
              networkLatency: '4.16 ms',
              serverRespTime: '13.75 ms',
              status: '活跃',
              startTime: '2026-11-04 09:35:36.103986',
              lastUpdated: '2026-11-04 17:05:59.991404',
              site: 'Server172.17',
              controllerName: '中控1 (德胜DC)',
            },
            {
              id: 'c1-int-5',
              name: '张江DC-P1到西安转接中心DC-P1',
              type: 'group',
              selected: false,
              ip: '172.17.3.2',
              link: 'TransLink(V1006)',
              totalFlow: '3.12 MB',
              speed: '98.40 Kbps',
              packetCount: 6120,
              avgPacketRate: '20.10 pps',
              networkLatency: '3.80 ms',
              serverRespTime: '11.20 ms',
              status: '活跃',
              startTime: '2026-11-04 09:35:40.100120',
              lastUpdated: '2026-11-04 17:05:58.120010',
              site: 'Server172.17',
              controllerName: '中控1 (德胜DC)',
            },
            {
              id: 'c1-int-6',
              name: '上海总部DC-P2到西安主中心DC-P1',
              type: 'group',
              selected: false,
              ip: '172.17.3.2',
              link: 'HQ Backbone(V1007)',
              totalFlow: '6.78 MB',
              speed: '189.20 Kbps',
              packetCount: 12400,
              avgPacketRate: '41.30 pps',
              networkLatency: '4.45 ms',
              serverRespTime: '14.80 ms',
              status: '活跃',
              startTime: '2026-11-04 09:35:45.300150',
              lastUpdated: '2026-11-04 17:05:59.400200',
              site: 'Server172.17',
              controllerName: '中控1 (德胜DC)',
            },
          ],
        },
        {
          id: 'c1-cat-vlan',
          name: 'VLAN分析组',
          type: 'category',
          expanded: false,
          children: [
            {
              id: 'c1-vlan-1',
              name: '德胜DC-VLAN100_核心生产链路',
              type: 'group',
              selected: false,
              ip: '172.17.3.2',
              link: 'VLAN100_Prod',
              totalFlow: '18.40 MB',
              speed: '450.10 Kbps',
              packetCount: 41200,
              avgPacketRate: '137.33 pps',
              networkLatency: '2.10 ms',
              serverRespTime: '8.40 ms',
              status: '活跃',
              startTime: '2026-11-04 09:30:00.000000',
              lastUpdated: '2026-11-04 17:05:59.000000',
              site: 'Server172.17',
              controllerName: '中控1 (德胜DC)',
            },
            {
              id: 'c1-vlan-2',
              name: '德胜DC-VLAN200_跨中心互联',
              type: 'group',
              selected: false,
              ip: '172.17.3.2',
              link: 'VLAN200_Inter',
              totalFlow: '11.20 MB',
              speed: '280.10 Kbps',
              packetCount: 25400,
              avgPacketRate: '84.66 pps',
              networkLatency: '3.20 ms',
              serverRespTime: '11.50 ms',
              status: '活跃',
              startTime: '2026-11-04 09:32:00.000000',
              lastUpdated: '2026-11-04 17:05:58.000000',
              site: 'Server172.17',
              controllerName: '中控1 (德胜DC)',
            },
          ],
        },
      ],
    },
    {
      id: 'tree-ctrl-2',
      name: '中控2 (稻香湖DC)',
      type: 'controller',
      expanded: false,
      children: [
        {
          id: 'c2-cat-interface',
          name: '接口分析组',
          type: 'category',
          expanded: true,
          children: [
            {
              id: 'c2-int-1',
              name: '稻香湖DC-P1到德胜DC-P1',
              type: 'group',
              selected: true,
              ip: '172.17.3.2',
              link: 'Core Switch(V1003)',
              totalFlow: '13.62 MB',
              speed: '380.91 Kbps',
              packetCount: 34100,
              avgPacketRate: '113.66 pps',
              networkLatency: '3.49 ms',
              serverRespTime: '52.04 ms',
              status: '活跃',
              startTime: '2026-11-04 09:35:32.144030',
              lastUpdated: '2026-11-04 17:05:59.991396',
              site: 'Server172.17',
              controllerName: '中控2 (稻香湖DC)',
            },
            {
              id: 'c2-int-2',
              name: '稻香湖DC-P1到上海总部DC-P2',
              type: 'group',
              selected: false,
              ip: '172.17.3.2',
              link: 'Business Zone 1(V1002)',
              totalFlow: '5.55 MB',
              speed: '155.19 Kbps',
              packetCount: 7300,
              avgPacketRate: '24.33 pps',
              networkLatency: '434.80 us',
              serverRespTime: '7.46 ms',
              status: '活跃',
              startTime: '2026-11-04 09:35:36.103100',
              lastUpdated: '2026-11-04 17:05:30.350960',
              site: 'Server172.17',
              controllerName: '中控2 (稻香湖DC)',
            },
            {
              id: 'c2-int-3',
              name: '稻香湖DC-P2到西安主中心DC-P2',
              type: 'group',
              selected: false,
              ip: '172.17.3.2',
              link: 'Business Zone 2(V1004)',
              totalFlow: '2.80 MB',
              speed: '78.31 Kbps',
              packetCount: 5120,
              avgPacketRate: '17.06 pps',
              networkLatency: '9.63 ms',
              serverRespTime: '15.10 ms',
              status: '活跃',
              startTime: '2026-11-04 09:35:36.103985',
              lastUpdated: '2026-11-04 17:05:59.991397',
              site: 'Server172.17',
              controllerName: '中控2 (稻香湖DC)',
            },
          ],
        },
        {
          id: 'c2-cat-vlan',
          name: 'VLAN分析组',
          type: 'category',
          expanded: false,
          children: [
            {
              id: 'c2-vlan-1',
              name: '稻香湖DC-VLAN10_数据交换专网',
              type: 'group',
              selected: false,
              ip: '172.17.3.2',
              link: 'VLAN10_Exchange',
              totalFlow: '9.20 MB',
              speed: '230.40 Kbps',
              packetCount: 18400,
              avgPacketRate: '61.33 pps',
              networkLatency: '3.10 ms',
              serverRespTime: '12.80 ms',
              status: '活跃',
              startTime: '2026-11-04 09:32:10.000000',
              lastUpdated: '2026-11-04 17:05:58.000000',
              site: 'Server172.17',
              controllerName: '中控2 (稻香湖DC)',
            },
          ],
        },
      ],
    },
    {
      id: 'tree-ctrl-3',
      name: '中控3 (张江DC)',
      type: 'controller',
      expanded: false,
      children: [
        {
          id: 'c3-cat-interface',
          name: '接口分析组',
          type: 'category',
          expanded: true,
          children: [
            {
              id: 'c3-int-1',
              name: '张江DC-P1到上海总部DC-P1',
              type: 'group',
              selected: false,
              ip: '172.17.3.2',
              link: 'Financial Bus(V2001)',
              totalFlow: '14.20 MB',
              speed: '390.10 Kbps',
              packetCount: 35600,
              avgPacketRate: '118.66 pps',
              networkLatency: '2.80 ms',
              serverRespTime: '45.10 ms',
              status: '活跃',
              startTime: '2026-11-04 09:35:30.000000',
              lastUpdated: '2026-11-04 17:05:59.000000',
              site: 'Server172.17',
              controllerName: '中控3 (张江DC)',
            },
            {
              id: 'c3-int-2',
              name: '张江DC-P1到德胜DC-P2',
              type: 'group',
              selected: false,
              ip: '172.17.3.2',
              link: 'Backup Sync(V2005)',
              totalFlow: '7.20 MB',
              speed: '180.12 Kbps',
              packetCount: 12040,
              avgPacketRate: '40.13 pps',
              networkLatency: '5.12 ms',
              serverRespTime: '35.60 ms',
              status: '活跃',
              startTime: '2026-11-04 09:38:22.341100',
              lastUpdated: '2026-11-04 17:05:57.432190',
              site: 'Server172.17',
              controllerName: '中控3 (张江DC)',
            },
          ],
        },
        {
          id: 'c3-cat-vlan',
          name: 'VLAN分析组',
          type: 'category',
          expanded: false,
          children: [
            {
              id: 'c3-vlan-1',
              name: '张江DC-VLAN101_金融交易通道',
              type: 'group',
              selected: false,
              ip: '172.17.3.2',
              link: 'VLAN101_Finance',
              totalFlow: '22.10 MB',
              speed: '580.30 Kbps',
              packetCount: 52100,
              avgPacketRate: '173.66 pps',
              networkLatency: '1.45 ms',
              serverRespTime: '6.20 ms',
              status: '活跃',
              startTime: '2026-11-04 09:30:10.000000',
              lastUpdated: '2026-11-04 17:05:59.000000',
              site: 'Server172.17',
              controllerName: '中控3 (张江DC)',
            },
          ],
        },
      ],
    },
  ]);

  // =========================================================================
  // Tab 2: 中控 - 纵向树形结构 (环境分类：产品 / 交行VIP / 升级环境 -> 探针 -> 接口)
  // =========================================================================
  const [controllerTree, setControllerTree] = useState<TreeNode[]>([
    {
      id: 'tree-env-product',
      name: '产品',
      type: 'controller',
      expanded: true,
      children: [
        {
          id: 'probe-632',
          name: '探针6.32（无智溯）',
          type: 'probe',
          expanded: false,
          children: [
            {
              id: 'p632-int1',
              name: '接口1',
              type: 'interface',
              selected: false,
              ip: '172.17.3.2',
              link: '探针6.32(接口1)',
              totalFlow: '12.40 MB',
              speed: '330.15 Kbps',
              packetCount: 29400,
              avgPacketRate: '98.00 pps',
              networkLatency: '3.80 ms',
              serverRespTime: '44.20 ms',
              status: '活跃',
              startTime: '2026-11-04 09:35:30.000000',
              lastUpdated: '2026-11-04 17:05:59.000000',
              site: 'Server172.17',
              controllerName: '产品',
            },
            {
              id: 'p632-int2',
              name: '接口2',
              type: 'interface',
              selected: false,
              ip: '172.17.3.2',
              link: '探针6.32(接口2)',
              totalFlow: '8.10 MB',
              speed: '210.40 Kbps',
              packetCount: 19100,
              avgPacketRate: '63.66 pps',
              networkLatency: '4.10 ms',
              serverRespTime: '38.00 ms',
              status: '活跃',
              startTime: '2026-11-04 09:35:35.000000',
              lastUpdated: '2026-11-04 17:05:58.000000',
              site: 'Server172.17',
              controllerName: '产品',
            },
          ],
        },
        {
          id: 'probe-147',
          name: '探针147',
          type: 'probe',
          expanded: true,
          children: [
            {
              id: 'p147-int1',
              name: '接口1',
              type: 'interface',
              selected: false,
              ip: '172.17.3.2',
              link: '探针147(接口1)',
              totalFlow: '15.60 MB',
              speed: '410.20 Kbps',
              packetCount: 36200,
              avgPacketRate: '120.66 pps',
              networkLatency: '2.90 ms',
              serverRespTime: '31.40 ms',
              status: '活跃',
              startTime: '2026-11-04 09:35:20.000000',
              lastUpdated: '2026-11-04 17:05:59.000000',
              site: 'Server172.17',
              controllerName: '产品',
            },
            {
              id: 'p147-int2',
              name: '接口2',
              type: 'interface',
              selected: false,
              ip: '172.17.3.2',
              link: '探针147(接口2)',
              totalFlow: '11.80 MB',
              speed: '295.40 Kbps',
              packetCount: 27500,
              avgPacketRate: '91.66 pps',
              networkLatency: '3.40 ms',
              serverRespTime: '36.80 ms',
              status: '活跃',
              startTime: '2026-11-04 09:35:25.000000',
              lastUpdated: '2026-11-04 17:05:59.000000',
              site: 'Server172.17',
              controllerName: '产品',
            },
          ],
        },
      ],
    },
    {
      id: 'tree-env-vip',
      name: '交行VIP',
      type: 'controller',
      expanded: false,
      children: [
        {
          id: 'probe-vip1',
          name: '探针VIP-01',
          type: 'probe',
          expanded: false,
          children: [
            {
              id: 'pvip1-int1',
              name: '接口1',
              type: 'interface',
              selected: false,
              ip: '172.17.3.2',
              link: 'VIP-01(接口1)',
              totalFlow: '21.50 MB',
              speed: '580.10 Kbps',
              packetCount: 51000,
              avgPacketRate: '170.00 pps',
              networkLatency: '1.60 ms',
              serverRespTime: '15.20 ms',
              status: '活跃',
              startTime: '2026-11-04 09:30:10.000000',
              lastUpdated: '2026-11-04 17:05:59.000000',
              site: 'Server172.17',
              controllerName: '交行VIP',
            },
            {
              id: 'pvip1-int2',
              name: '接口2',
              type: 'interface',
              selected: false,
              ip: '172.17.3.2',
              link: 'VIP-01(接口2)',
              totalFlow: '16.30 MB',
              speed: '430.50 Kbps',
              packetCount: 38500,
              avgPacketRate: '128.33 pps',
              networkLatency: '2.10 ms',
              serverRespTime: '21.60 ms',
              status: '活跃',
              startTime: '2026-11-04 09:30:15.000000',
              lastUpdated: '2026-11-04 17:05:59.000000',
              site: 'Server172.17',
              controllerName: '交行VIP',
            },
          ],
        },
        {
          id: 'probe-vip2',
          name: '探针VIP-02',
          type: 'probe',
          expanded: false,
          children: [
            {
              id: 'pvip2-int1',
              name: '接口1',
              type: 'interface',
              selected: false,
              ip: '172.17.3.2',
              link: 'VIP-02(接口1)',
              totalFlow: '14.80 MB',
              speed: '390.20 Kbps',
              packetCount: 35000,
              avgPacketRate: '116.66 pps',
              networkLatency: '2.40 ms',
              serverRespTime: '24.10 ms',
              status: '活跃',
              startTime: '2026-11-04 09:32:00.000000',
              lastUpdated: '2026-11-04 17:05:58.000000',
              site: 'Server172.17',
              controllerName: '交行VIP',
            },
          ],
        },
      ],
    },
    {
      id: 'tree-env-upgrade',
      name: '升级环境',
      type: 'controller',
      expanded: false,
      children: [
        {
          id: 'probe-up1',
          name: '升级探针Alpha',
          type: 'probe',
          expanded: false,
          children: [
            {
              id: 'pup1-int1',
              name: '接口1',
              type: 'interface',
              selected: false,
              ip: '172.17.3.2',
              link: 'Alpha(接口1)',
              totalFlow: '6.40 MB',
              speed: '160.20 Kbps',
              packetCount: 15200,
              avgPacketRate: '50.66 pps',
              networkLatency: '5.20 ms',
              serverRespTime: '48.50 ms',
              status: '活跃',
              startTime: '2026-11-04 09:38:00.000000',
              lastUpdated: '2026-11-04 17:05:55.000000',
              site: 'Server172.17',
              controllerName: '升级环境',
            },
            {
              id: 'pup1-int2',
              name: '接口2',
              type: 'interface',
              selected: false,
              ip: '172.17.3.2',
              link: 'Alpha(接口2)',
              totalFlow: '4.80 MB',
              speed: '120.40 Kbps',
              packetCount: 11400,
              avgPacketRate: '38.00 pps',
              networkLatency: '5.60 ms',
              serverRespTime: '52.10 ms',
              status: '活跃',
              startTime: '2026-11-04 09:38:10.000000',
              lastUpdated: '2026-11-04 17:05:55.000000',
              site: 'Server172.17',
              controllerName: '升级环境',
            },
          ],
        },
      ],
    },
  ]);

  // =========================================================================
  // Tab 3: 探针分析 - 纵向树形结构 (获取探针分类配置内容：产品 / 交行VIP / 升级环境 -> DataCenter探针 -> 接口)
  // =========================================================================
  const [probeTree, setProbeTree] = useState<TreeNode[]>([
    {
      id: 'pg-env-product',
      name: '产品',
      type: 'category',
      expanded: true,
      children: [
        {
          id: 'pg-dc-sh',
          name: 'DataCenter-SH',
          type: 'probe',
          expanded: true,
          children: [
            {
              id: 'pg-dc-sh-int1',
              name: '接口1',
              displayName: 'DataCenter-SH / 接口1',
              type: 'interface',
              selected: false,
              ip: '172.17.3.2',
              link: 'DataCenter-SH(接口1)',
              totalFlow: '18.24 MB',
              speed: '482.60 Kbps',
              packetCount: 42150,
              avgPacketRate: '140.50 pps',
              networkLatency: '2.15 ms',
              serverRespTime: '28.40 ms',
              status: '活跃',
              startTime: '2026-11-04 09:35:10.000000',
              lastUpdated: '2026-11-04 17:05:59.000000',
              site: 'Server172.17',
              controllerName: '产品',
            },
          ],
        },
      ],
    },
    {
      id: 'pg-env-vip',
      name: '交行VIP',
      type: 'category',
      expanded: false,
      children: [
        {
          id: 'pg-dc-vip1',
          name: 'DataCenter-VIP',
          type: 'probe',
          expanded: false,
          children: [
            {
              id: 'pg-dc-vip1-int1',
              name: '接口1',
              displayName: 'DataCenter-VIP / 接口1',
              type: 'interface',
              selected: false,
              ip: '172.17.3.2',
              link: 'DataCenter-VIP(接口1)',
              totalFlow: '24.60 MB',
              speed: '615.30 Kbps',
              packetCount: 58300,
              avgPacketRate: '194.33 pps',
              networkLatency: '1.45 ms',
              serverRespTime: '14.80 ms',
              status: '活跃',
              startTime: '2026-11-04 09:30:05.000000',
              lastUpdated: '2026-11-04 17:05:59.000000',
              site: 'Server172.17',
              controllerName: '交行VIP',
            },
            {
              id: 'pg-dc-vip1-int2',
              name: '接口2',
              displayName: 'DataCenter-VIP / 接口2',
              type: 'interface',
              selected: false,
              ip: '172.17.3.2',
              link: 'DataCenter-VIP(接口2)',
              totalFlow: '15.90 MB',
              speed: '405.80 Kbps',
              packetCount: 37200,
              avgPacketRate: '124.00 pps',
              networkLatency: '1.90 ms',
              serverRespTime: '19.50 ms',
              status: '活跃',
              startTime: '2026-11-04 09:30:12.000000',
              lastUpdated: '2026-11-04 17:05:58.000000',
              site: 'Server172.17',
              controllerName: '交行VIP',
            },
          ],
        },
      ],
    },
    {
      id: 'pg-env-upgrade',
      name: '升级环境',
      type: 'category',
      expanded: false,
      children: [
        {
          id: 'pg-dc-upg',
          name: 'DataCenter-Test',
          type: 'probe',
          expanded: false,
          children: [
            {
              id: 'pg-dc-upg-int1',
              name: '接口1',
              displayName: 'DataCenter-Test / 接口1',
              type: 'interface',
              selected: false,
              ip: '172.17.3.2',
              link: 'DataCenter-Test(接口1)',
              totalFlow: '7.15 MB',
              speed: '185.40 Kbps',
              packetCount: 16800,
              avgPacketRate: '56.00 pps',
              networkLatency: '4.60 ms',
              serverRespTime: '42.10 ms',
              status: '活跃',
              startTime: '2026-11-04 09:38:00.000000',
              lastUpdated: '2026-11-04 17:05:55.000000',
              site: 'Server172.17',
              controllerName: '升级环境',
            },
            {
              id: 'pg-dc-upg-int2',
              name: '接口2',
              displayName: 'DataCenter-Test / 接口2',
              type: 'interface',
              selected: false,
              ip: '172.17.3.2',
              link: 'DataCenter-Test(接口2)',
              totalFlow: '5.30 MB',
              speed: '132.90 Kbps',
              packetCount: 12450,
              avgPacketRate: '41.50 pps',
              networkLatency: '5.10 ms',
              serverRespTime: '47.30 ms',
              status: '活跃',
              startTime: '2026-11-04 09:38:08.000000',
              lastUpdated: '2026-11-04 17:05:55.000000',
              site: 'Server172.17',
              controllerName: '升级环境',
            },
          ],
        },
      ],
    },
  ]);

  // Multi-controller Result Tab State in the Results Table
  const [activeResultCtrlId, setActiveResultCtrlId] = useState<string>('中控1 (德胜DC)');

  // Table row multi-selection
  const [selectedRowIds, setSelectedRowIds] = useState<string[]>([]);

  // Sorting
  const [sortField, setSortField] = useState<keyof TreeNode>('totalFlow');
  const [sortAsc, setSortAsc] = useState<boolean>(false);

  // Helper: Get all leaf nodes
  const getAllLeaves = (nodes: TreeNode[]): TreeNode[] => {
    let result: TreeNode[] = [];
    nodes.forEach((node) => {
      if (node.children && node.children.length > 0) {
        result = result.concat(getAllLeaves(node.children));
      } else {
        result.push(node);
      }
    });
    return result;
  };

  const allAnalysisLeaves = useMemo(() => getAllLeaves(analysisTree), [analysisTree]);
  const allCtrlLeaves = useMemo(() => getAllLeaves(controllerTree), [controllerTree]);
  const allProbeLeaves = useMemo(() => getAllLeaves(probeTree), [probeTree]);

  const selectedAnalysisLeaves = useMemo(
    () => allAnalysisLeaves.filter((n) => n.selected),
    [allAnalysisLeaves]
  );

  const selectedCtrlLeaves = useMemo(
    () => allCtrlLeaves.filter((n) => n.selected),
    [allCtrlLeaves]
  );

  const selectedProbeLeaves = useMemo(
    () => allProbeLeaves.filter((n) => n.selected),
    [allProbeLeaves]
  );

  // Mutual exclusion: Clear functions
  const clearAnalysisTree = () => {
    const deselectNode = (nodes: TreeNode[]): TreeNode[] =>
      nodes.map((node) => ({
        ...node,
        selected: false,
        children: node.children ? deselectNode(node.children) : undefined,
      }));
    setAnalysisTree((prev) => deselectNode(prev));
  };

  const clearControllerTree = () => {
    const deselectNode = (nodes: TreeNode[]): TreeNode[] =>
      nodes.map((node) => ({
        ...node,
        selected: false,
        children: node.children ? deselectNode(node.children) : undefined,
      }));
    setControllerTree((prev) => deselectNode(prev));
  };

  const clearProbeTree = () => {
    const deselectNode = (nodes: TreeNode[]): TreeNode[] =>
      nodes.map((node) => ({
        ...node,
        selected: false,
        children: node.children ? deselectNode(node.children) : undefined,
      }));
    setProbeTree((prev) => deselectNode(prev));
  };

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);

  // Check state calculation for tree node (checked, indeterminate, unchecked)
  const getNodeCheckState = (node: TreeNode): { isChecked: boolean; isIndeterminate: boolean } => {
    const leaves = getAllLeaves([node]);
    if (leaves.length === 0) return { isChecked: false, isIndeterminate: false };
    const selCount = leaves.filter((l) => l.selected).length;
    const isChecked = selCount === leaves.length;
    const isIndeterminate = selCount > 0 && selCount < leaves.length;
    return { isChecked, isIndeterminate };
  };

  // Generic Expand/Collapse
  const handleToggleExpand = (
    tree: 'analysis' | 'controller' | 'probe',
    nodeId: string,
    e: React.MouseEvent
  ) => {
    e.stopPropagation();
    const updateExpand = (nodes: TreeNode[]): TreeNode[] =>
      nodes.map((n) => {
        if (n.id === nodeId) {
          return { ...n, expanded: !n.expanded };
        }
        if (n.children) {
          return { ...n, children: updateExpand(n.children) };
        }
        return n;
      });

    if (tree === 'analysis') {
      setAnalysisTree((prev) => updateExpand(prev));
    } else if (tree === 'controller') {
      setControllerTree((prev) => updateExpand(prev));
    } else {
      setProbeTree((prev) => updateExpand(prev));
    }
  };

  // Generic Checkbox Toggle (with Hierarchical Cascade + Mutual Exclusion)
  const handleToggleCheckbox = (
    tree: 'analysis' | 'controller' | 'probe',
    node: TreeNode,
    e: React.MouseEvent
  ) => {
    e.stopPropagation();

    // Mutual exclusion between tabs
    if (tree === 'analysis') {
      clearControllerTree();
      clearProbeTree();
    } else if (tree === 'controller') {
      clearAnalysisTree();
      clearProbeTree();
    } else {
      clearAnalysisTree();
      clearControllerTree();
    }

    const leaves = getAllLeaves([node]);
    const allSelected = leaves.every((l) => l.selected);
    const targetState = !allSelected;

    const setLeafState = (nodes: TreeNode[]): TreeNode[] =>
      nodes.map((n) => {
        if (n.id === node.id) {
          const makeState = (subNodes: TreeNode[]): TreeNode[] =>
            subNodes.map((sn) => ({
              ...sn,
              selected: targetState,
              children: sn.children ? makeState(sn.children) : undefined,
            }));
          return {
            ...n,
            selected: targetState,
            children: n.children ? makeState(n.children) : undefined,
          };
        }
        if (n.children) {
          return { ...n, children: setLeafState(n.children) };
        }
        return n;
      });

    if (tree === 'analysis') {
      setAnalysisTree((prev) => setLeafState(prev));
    } else if (tree === 'controller') {
      setControllerTree((prev) => setLeafState(prev));
    } else {
      setProbeTree((prev) => setLeafState(prev));
    }
  };

  // Controllers grouping for the search results tabs
  const resultControllers = useMemo(() => {
    // If analysis groups are selected: group by controllerName
    if (selectedAnalysisLeaves.length > 0) {
      const map = new Map<string, TreeNode[]>();
      selectedAnalysisLeaves.forEach((leaf) => {
        const cName = leaf.controllerName || '中控1 (德胜DC)';
        if (!map.has(cName)) map.set(cName, []);
        map.get(cName)!.push(leaf);
      });
      return Array.from(map.entries()).map(([name, list]) => ({
        id: name,
        name,
        count: list.length,
        items: list,
      }));
    }

    // If controller links are selected: group by controller/environment name
    if (selectedCtrlLeaves.length > 0) {
      const map = new Map<string, TreeNode[]>();
      selectedCtrlLeaves.forEach((leaf) => {
        const cName = leaf.controllerName || '产品';
        if (!map.has(cName)) map.set(cName, []);
        map.get(cName)!.push(leaf);
      });
      return Array.from(map.entries()).map(([name, list]) => ({
        id: name,
        name: `${name}中控`,
        count: list.length,
        items: list,
      }));
    }

    // If probe analysis items are selected: group by probe category name
    if (selectedProbeLeaves.length > 0) {
      const map = new Map<string, TreeNode[]>();
      selectedProbeLeaves.forEach((leaf) => {
        const cName = leaf.controllerName || '产品';
        if (!map.has(cName)) map.set(cName, []);
        map.get(cName)!.push(leaf);
      });
      return Array.from(map.entries()).map(([name, list]) => ({
        id: name,
        name: `${name} (探针分组)`,
        count: list.length,
        items: list,
      }));
    }

    // Default fallback
    return [
      {
        id: '中控1 (德胜DC)',
        name: '中控1 (德胜DC)',
        count: 4,
        items: getAllLeaves(analysisTree).slice(0, 4),
      },
    ];
  }, [selectedAnalysisLeaves, selectedCtrlLeaves, selectedProbeLeaves, analysisTree]);

  // Keep activeResultCtrlId valid
  useEffect(() => {
    if (resultControllers.length > 0) {
      const exists = resultControllers.some((c) => c.id === activeResultCtrlId);
      if (!exists) {
        setActiveResultCtrlId(resultControllers[0].id);
      }
    }
  }, [resultControllers, activeResultCtrlId]);

  const currentResultCtrl =
    resultControllers.find((c) => c.id === activeResultCtrlId) || resultControllers[0];

  // Filtered and sorted table data
  const selected=[...selectedAnalysisLeaves,...selectedCtrlLeaves,...selectedProbeLeaves]
  const pool=selectedAnalysisLeaves.length?allAnalysisLeaves:selectedCtrlLeaves.length?allCtrlLeaves:allProbeLeaves
  const ranked=(items:TreeNode[])=>items.map(o=>({...o,rank:pool.indexOf(o)}))
  const kind=selectedAnalysisLeaves.length?'分析组名称':selectedCtrlLeaves.length?'中控名称':'探针分组名称'
  const groups=session?(selected.length?resultControllers.map(c=>({...c,count:sessionRows(ranked(c.items),activeTab==='tcp',query).length})):[]):resultControllers
  const visibleItems=selected.length?ranked(currentResultCtrl?.items||[]):[]
  const currentTableRows = useMemo(() => {
    const list = currentResultCtrl?.items || [];
    const filtered = searchVal.trim()
      ? list.filter(
          (g) =>
            (g.ip && g.ip.includes(searchVal.trim())) ||
            g.name.includes(searchVal.trim()) ||
            (g.displayName && g.displayName.includes(searchVal.trim()))
        )
      : list;

    return [...filtered].sort((a, b) => {
      const valA = a[sortField];
      const valB = b[sortField];
      if (typeof valA === 'number' && typeof valB === 'number') {
        return sortAsc ? valA - valB : valB - valA;
      }
      return sortAsc
        ? String(valA || '').localeCompare(String(valB || ''))
        : String(valB || '').localeCompare(String(valA || ''));
    });
  }, [currentResultCtrl, searchVal, sortField, sortAsc]);

  // Table row selection toggles
  const handleSelectAllRows = () => {
    if (selectedRowIds.length === currentTableRows.length) {
      setSelectedRowIds([]);
    } else {
      setSelectedRowIds(currentTableRows.map((g) => g.id));
    }
  };

  const handleToggleRow = (id: string) => {
    setSelectedRowIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Sort toggle
  const handleSort = (field: keyof TreeNode) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  // Close tab in result view (unselects all groups in that controller)
  const handleCloseResultTab = (ctrlId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    // Deselect leaves matching this controller
    const deselectCtrl = (nodes: TreeNode[]): TreeNode[] =>
      nodes.map((n) => {
        const matches = n.controllerName === ctrlId || n.name === ctrlId;
        return {
          ...n,
          selected: matches ? false : n.selected,
          children: n.children ? deselectCtrl(n.children) : undefined,
        };
      });

    setAnalysisTree((prev) => deselectCtrl(prev));
    setControllerTree((prev) => deselectCtrl(prev));
    setProbeTree((prev) => deselectCtrl(prev));
  };

  // =========================================================================
  // 纵向树形节点渲染器 (Vertical Tree View Renderer for Analysis, Controller & Probe)
  // =========================================================================
  const renderVerticalTreeNode = (
    tree: 'analysis' | 'controller' | 'probe',
    node: TreeNode,
    depth: number = 0
  ) => {
    const hasChildren = node.children && node.children.length > 0;
    const { isChecked, isIndeterminate } = getNodeCheckState(node);

    return (
      <div key={node.id} className="select-none">
        <div
          className="flex items-center justify-between py-1.5 px-3 hover:bg-slate-50 cursor-pointer text-xs transition-colors"
          style={{ paddingLeft: `${12 + depth * 18}px` }}
        >
          <div className="flex items-center gap-2 truncate pr-2">
            {/* Expand / Collapse square button [+] / [-] */}
            {hasChildren ? (
              <button
                type="button"
                onClick={(e) => handleToggleExpand(tree, node.id, e)}
                className="w-3.5 h-3.5 border border-[#0091ff] rounded-xs flex items-center justify-center text-[#0091ff] text-[10px] font-bold bg-white hover:bg-blue-50 cursor-pointer shrink-0"
              >
                {node.expanded ? '-' : '+'}
              </button>
            ) : (
              <div className="w-3.5 h-3.5 shrink-0" />
            )}

            {/* Type Icons */}
            {node.type === 'controller' && (
              <Server className="w-3.5 h-3.5 text-[#0091ff] shrink-0" />
            )}
            {node.type === 'category' && (
              <Folder className="w-3.5 h-3.5 text-slate-400 fill-slate-200 shrink-0" />
            )}
            {node.type === 'group' && (
              /* Blue Topology Branching Nodes Icon for Analysis Groups */
              <svg className="w-3.5 h-3.5 text-[#0091ff] shrink-0" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="3" cy="12" r="1.8" fill="currentColor" />
                <circle cx="3" cy="4" r="1.8" fill="currentColor" />
                <circle cx="12" cy="8" r="1.8" fill="currentColor" />
                <path d="M3 6v4M5 4.5l5 2.5M5 11.5l5-2.5" stroke="currentColor" strokeWidth="1.4" />
              </svg>
            )}
            {node.type === 'probe' && (
              <Monitor className="w-3.5 h-3.5 text-slate-500 shrink-0 stroke-[1.8]" />
            )}
            {node.type === 'interface' && (
              <Network className="w-3.5 h-3.5 text-[#0091ff] shrink-0 stroke-[1.8]" />
            )}

            {/* Node Name */}
            <span
              onClick={(e) =>
                hasChildren
                  ? handleToggleExpand(tree, node.id, e)
                  : handleToggleCheckbox(tree, node, e)
              }
              className={`truncate hover:text-[#0091ff] cursor-pointer ${
                hasChildren ? 'text-slate-700 font-medium' : 'text-slate-600'
              }`}
              title={node.name}
            >
              {node.name}
            </span>
          </div>

          {/* Checkbox on the FAR RIGHT */}
          <div
            onClick={(e) => handleToggleCheckbox(tree, node, e)}
            className={`w-3.5 h-3.5 rounded-xs flex items-center justify-center cursor-pointer transition-colors shrink-0 ml-4 ${
              isChecked || isIndeterminate
                ? 'bg-[#0091ff] border border-[#0091ff]'
                : 'border border-slate-300 bg-white hover:border-[#0091ff]'
            }`}
          >
            {isChecked ? (
              <svg className="w-2.5 h-2.5 text-white" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M2 6l3 3 5-6" />
              </svg>
            ) : isIndeterminate ? (
              <div className="w-2 h-0.5 bg-white rounded-full" />
            ) : null}
          </div>
        </div>

        {/* Render Children if expanded (纵向展开) */}
        {hasChildren && node.expanded && (
          <div>
            {node.children!.map((child) => renderVerticalTreeNode(tree, child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-white text-slate-800 font-sans select-none">
      {/* Left Sidebar */}
      <aside className="w-[208px] shrink-0 bg-[#262930] text-gray-200 flex flex-col justify-between select-none z-20">
        <div>
          {/* Logo / System Title */}
          <div className="h-[48px] flex items-center px-4 font-bold text-white text-[15px] tracking-wide">
            <span>统一管理平台</span>
          </div>

          {/* Navigation Menu */}
          <nav className="mt-1 space-y-0.5 text-[13px]">
            {/* 全局搜索 */}
            <div className="flex items-center gap-3 px-4 py-2 text-gray-200 hover:text-white hover:bg-[#2f343e] cursor-default transition-colors">
              <Search className="w-4 h-4 text-gray-300 stroke-[1.8]" />
              <span>全局搜索</span>
            </div>

            {/* 大屏 */}
            <div className="flex items-center gap-3 px-4 py-2 text-gray-200 hover:text-white hover:bg-[#2f343e] cursor-default transition-colors">
              <Monitor className="w-4 h-4 text-gray-300 stroke-[1.8]" />
              <span>大屏</span>
            </div>

            {/* UCM分组 (Expanded) */}
            <div>
              <div className="flex items-center justify-between px-4 py-2 text-gray-200 hover:text-white hover:bg-[#2f343e] cursor-default transition-colors">
                <div className="flex items-center gap-3">
                  <LayoutGrid className="w-4 h-4 text-gray-300 stroke-[1.8]" />
                  <span>UCM分组</span>
                </div>
                <ChevronUp className="w-3.5 h-3.5 text-gray-400 stroke-[2]" />
              </div>

              {/* Submenu items */}
              <div className="bg-[#1e2127] py-1 text-[13px]">
                <div className="pl-11 pr-4 py-2 text-gray-200 hover:text-white hover:bg-[#282d37] cursor-default transition-colors">
                  总览
                </div>
                <div className="pl-11 pr-4 py-2 text-gray-200 hover:text-white hover:bg-[#282d37] cursor-default transition-colors">
                  探针分组
                </div>
              </div>
            </div>

            {/* 配置 (Collapsed) */}
            <div className="flex items-center justify-between px-4 py-2 text-gray-200 hover:text-white hover:bg-[#2f343e] cursor-default transition-colors">
              <div className="flex items-center gap-3">
                <Settings className="w-4 h-4 text-gray-300 stroke-[1.8]" />
                <span>配置</span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400 stroke-[2]" />
            </div>
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="h-10 px-4 flex items-center justify-between border-t border-[#313640] text-gray-400">
          <HelpCircle className="w-4 h-4 text-gray-400 hover:text-gray-200 cursor-default stroke-[1.8]" />
          <ArrowLeft className="w-4 h-4 text-gray-400 hover:text-gray-200 cursor-default stroke-[1.8]" />
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto bg-white">
        {/* Top Header Bar */}
        <header className="h-[48px] shrink-0 bg-[#262930] flex items-center justify-end px-6 text-xs text-gray-300 select-none">
          <div className="flex items-center gap-1.5 cursor-default hover:text-white">
            <span className="text-gray-400">欢迎您</span>
            <span className="text-white font-normal ml-0.5">admin</span>
            <ChevronDown className="w-3 h-3 text-gray-400 stroke-[2] ml-0.5" />
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 p-6 pt-5 relative">
          {/* Top-Right "高级配置" button */}
          <div className="flex justify-end">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-[#d9d9d9] rounded-sm text-xs text-slate-700 hover:bg-slate-50 transition-colors cursor-default"
            >
              <svg
                className="w-3.5 h-3.5 text-slate-500"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.3"
              >
                <circle cx="8" cy="8" r="2.5" />
                <path d="M8 1.5v1.2M8 13.3v1.2M1.5 8h1.2M13.3 8h1.2M3.4 3.4l.9.9M11.7 11.7l.9.9M3.4 12.6l.9-.9M11.7 4.3l.9-.9" />
              </svg>
              <span>高级配置</span>
            </button>
          </div>

          {/* Search Module Area */}
          <div className={session?"mt-2 min-w-0":"mt-2 max-w-[1400px]"} ref={dropdownRef}>
            {/* Top Row: Date/Time range + quick filter action pills */}
            <div className="flex items-center justify-between">
              {/* Date/Time picker box */}
              <div className="inline-flex items-center gap-2 bg-[#fcfcfd] border border-[#e2e5ec] rounded-xs px-3 py-1.5 text-xs text-slate-700">
                <Clock className="w-3.5 h-3.5 text-slate-400 stroke-[1.8]" />
                <span className="tabular-nums">2026-11-04 16:31</span>
                <span className="text-slate-500 mx-1">至</span>
                <span className="tabular-nums">2026-11-04 16:36</span>
              </div>

              {/* Right indicators */}
              <div className="flex items-center gap-2.5">
                {/* 指标选择 */}
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 bg-[#f4f5f7] border border-[#e4e7ed] px-2.5 py-1 text-xs text-slate-700 rounded-xs hover:bg-[#ebedf1] transition-colors cursor-default"
                >
                  <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none">
                    <rect x="2" y="2" width="12" height="12" rx="1.5" fill="#E0F2FE" />
                    <rect x="4" y="8" width="2" height="4" fill="#0284C7" />
                    <rect x="7" y="5" width="2" height="7" fill="#F59E0B" />
                    <rect x="10" y="7" width="2" height="5" fill="#10B981" />
                  </svg>
                  <span>指标选择</span>
                </button>

                {/* 精确过滤 */}
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 bg-[#f4f5f7] border border-[#e4e7ed] px-2.5 py-1 text-xs text-slate-700 rounded-xs hover:bg-[#ebedf1] transition-colors cursor-default"
                >
                  <svg
                    className="w-3.5 h-3.5 text-[#0091ff]"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  >
                    <circle cx="8" cy="8" r="5" />
                    <line x1="8" y1="1.5" x2="8" y2="4.5" />
                    <line x1="8" y1="11.5" x2="8" y2="14.5" />
                    <line x1="1.5" y1="8" x2="4.5" y2="8" />
                    <line x1="11.5" y1="8" x2="14.5" y2="8" />
                    <circle cx="8" cy="8" r="1.5" fill="currentColor" stroke="none" />
                  </svg>
                  <span>精确过滤</span>
                </button>
              </div>
            </div>

            {/* Middle Row: Object Category Tabs */}
            <div className="mt-4 flex items-end">
              <button
                type="button"
                onClick={() => setActiveTab('host')}
                className={`px-5 py-1.5 text-xs font-normal rounded-t-xs cursor-default transition-colors ${
                  activeTab === 'host'
                    ? 'bg-[#0091ff] text-white'
                    : 'text-slate-600 hover:text-slate-900 bg-transparent'
                }`}
              >
                主机
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('ip')}
                className={`px-5 py-1.5 text-xs font-normal rounded-t-xs cursor-default transition-colors ${
                  activeTab === 'ip'
                    ? 'bg-[#0091ff] text-white'
                    : 'text-slate-600 hover:text-slate-900 bg-transparent'
                }`}
              >
                IP会话
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('tcp')}
                className={`px-5 py-1.5 text-xs font-normal rounded-t-xs cursor-default transition-colors ${
                  activeTab === 'tcp'
                    ? 'bg-[#0091ff] text-white'
                    : 'text-slate-600 hover:text-slate-900 bg-transparent'
                }`}
              >
                TCP会话
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('udp')}
                className={`px-5 py-1.5 text-xs font-normal rounded-t-xs cursor-default transition-colors ${
                  activeTab === 'udp'
                    ? 'bg-[#0091ff] text-white'
                    : 'text-slate-600 hover:text-slate-900 bg-transparent'
                }`}
              >
                UDP会话
              </button>
            </div>

            {/* Bottom Row: Unified Search Input with bright blue outline */}
            <div className="relative">
              <div
                className={`border border-[#0091ff] bg-white flex items-center h-10 w-full transition-all ${
                  isDropdownOpen ? 'rounded-tr-xs' : 'rounded-b-xs rounded-tr-xs'
                }`}
              >
                {/* Left Selector: Trigger for Dropdown Modal */}
                <button
                  type="button"
                  onClick={() => setIsDropdownOpen((prev) => !prev)}
                  className="flex items-center gap-2 px-3.5 h-full text-xs text-slate-800 shrink-0 border-r border-[#e5e7eb] bg-white hover:bg-slate-50/80 cursor-pointer select-none transition-colors"
                >
                  {/* Icon reflects selection type */}
                  {selectedAnalysisLeaves.length > 0 ? (
                    <LayoutGrid className="w-4 h-4 text-[#0091ff] stroke-[1.8]" />
                  ) : (
                    <svg
                      className="w-4 h-4 text-[#0091ff]"
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.4"
                    >
                      <rect x="2" y="3" width="12" height="9" rx="1.5" />
                      <path d="M5 12v2h6v-2" />
                      <path d="M5 6h2v3H5z" fill="currentColor" stroke="none" />
                      <path d="M9 6h2v3H9z" fill="currentColor" stroke="none" />
                    </svg>
                  )}

                  {/* Mutually exclusive count label matching 5个分析组已选择 */}
                  <span>
                    {selectedAnalysisLeaves.length > 0
                      ? `${selectedAnalysisLeaves.length}个分析组已选择`
                      : selectedCtrlLeaves.length > 0
                      ? `${selectedCtrlLeaves.length}条链路已选择`
                      : selectedProbeLeaves.length > 0
                      ? `${selectedProbeLeaves.length}个探针已选择`
                      : '选择分析对象'}
                  </span>

                  {isDropdownOpen ? (
                    <ChevronUp className="w-3.5 h-3.5 text-slate-400 stroke-[2] ml-1" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400 stroke-[2] ml-1" />
                  )}
                </button>

                {session ? <form className="flex flex-1 items-center px-3 min-w-0 gap-2 text-xs" onSubmit={e=>{e.preventDefault();submit()}}>
                  <Search size={16} color="#aaa"/>
                  {fields.map((f,i)=><React.Fragment key={f}>
                    {i===2?<ArrowRight size={15} color="#999"/>:i!==0?<span className="h-4 border-l border-gray-200"/>:null}
                    <input className="flex-1 min-w-0 px-1 outline-none placeholder:text-gray-300 select-text" aria-label={f} placeholder={f} value={draft[i]} onFocus={()=>setIsDropdownOpen(false)} onChange={e=>{setError('');setDraft(draft.map((v,j)=>j===i?e.target.value:v))}}/>
                  </React.Fragment>)}
                  <button className="bg-[#0091ff] hover:bg-sky-600 text-white px-4 h-7 rounded-xs cursor-pointer whitespace-nowrap">开始搜索</button>
                </form> :
                <div className="flex-1 flex items-center px-3.5 h-full gap-2">
                  <input
                    type="text"
                    value={searchVal}
                    onKeyDown={e=>{if(e.key==='Enter'&&searchVal.trim())remember([searchVal.trim()])}}
                    onChange={(e) => setSearchVal(e.target.value)}
                    placeholder="IP支持离散IP、IP段及IP/子网掩码"
                    className="w-full text-xs text-slate-800 placeholder:text-slate-400 outline-none bg-transparent"
                  />
                  <button onClick={()=>searchVal.trim()&&remember([searchVal.trim()])} title="搜索"><Search className="w-4 h-4 text-slate-400 shrink-0 stroke-[1.8] cursor-pointer" /></button>
                </div>}
              </div>

              {/* ============================================================== */}
              {/* DROPDOWN PANEL: 纵向树形结构 (分析组 | 中控 | 探针分析)         */}
              {/* ============================================================== */}
              {isDropdownOpen && (
                <div className="absolute top-[39px] left-0 z-50 bg-white border border-[#e5e7eb] shadow-xl rounded-b-xs text-xs select-none w-[420px]">
                  {/* Top Tabs inside Dropdown: 分析组 | 中控 | 探针分析 */}
                  <div className="flex items-center gap-5 px-4 pt-2 border-b border-[#e5e7eb] bg-white">
                    {/* Tab 1: 分析组 */}
                    <button
                      type="button"
                      onClick={() => setDropdownTab('analysisGroup')}
                      className={`flex items-center gap-1.5 pb-2 -mb-[1px] whitespace-nowrap cursor-pointer transition-all ${
                        dropdownTab === 'analysisGroup'
                          ? 'text-[#0091ff] font-medium border-b-2 border-[#0091ff]'
                          : 'text-slate-600 hover:text-slate-900 border-b-2 border-transparent'
                      }`}
                    >
                      <span>分析组</span>
                      <span
                        className={`text-[11px] px-1.5 py-0.2 rounded-full font-medium ${
                          dropdownTab === 'analysisGroup'
                            ? 'bg-[#e6f4ff] text-[#0091ff]'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {selectedAnalysisLeaves.length > 0
                          ? `${selectedAnalysisLeaves.length}条`
                          : `${allAnalysisLeaves.length}条`}
                      </span>
                    </button>

                    {/* Tab 2: 中控 */}
                    <button
                      type="button"
                      onClick={() => setDropdownTab('controller')}
                      className={`flex items-center gap-1.5 pb-2 -mb-[1px] whitespace-nowrap cursor-pointer transition-all ${
                        dropdownTab === 'controller'
                          ? 'text-[#0091ff] font-medium border-b-2 border-[#0091ff]'
                          : 'text-slate-600 hover:text-slate-900 border-b-2 border-transparent'
                      }`}
                    >
                      <span>中控</span>
                      <span
                        className={`text-[11px] px-1.5 py-0.2 rounded-full font-medium ${
                          dropdownTab === 'controller'
                            ? 'bg-[#e6f4ff] text-[#0091ff]'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {selectedCtrlLeaves.length > 0
                          ? `${selectedCtrlLeaves.length}条`
                          : `${allCtrlLeaves.length}条`}
                      </span>
                    </button>

                    {/* Tab 3: 探针分组 */}
                    <button
                      type="button"
                      onClick={() => setDropdownTab('probeGroup')}
                      className={`flex items-center gap-1.5 pb-2 -mb-[1px] whitespace-nowrap cursor-pointer transition-all ${
                        dropdownTab === 'probeGroup'
                          ? 'text-[#0091ff] font-medium border-b-2 border-[#0091ff]'
                          : 'text-slate-600 hover:text-slate-900 border-b-2 border-transparent'
                      }`}
                    >
                      <span>探针分组</span>
                      <span
                        className={`text-[11px] px-1.5 py-0.2 rounded-full font-medium ${
                          dropdownTab === 'probeGroup'
                            ? 'bg-[#e6f4ff] text-[#0091ff]'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {selectedProbeLeaves.length > 0
                          ? `${selectedProbeLeaves.length}条`
                          : `${allProbeLeaves.length}条`}
                      </span>
                    </button>
                  </div>

                  {/* TAB 1 CONTENT: 分析组纵向树形展示 (中控 -> 接口/VLAN分析组 -> 具体分析组) */}
                  {dropdownTab === 'analysisGroup' && (
                    <div className="py-2 max-h-[350px] overflow-y-auto">
                      {analysisTree.map((node) => renderVerticalTreeNode('analysis', node, 0))}
                    </div>
                  )}

                  {/* TAB 2 CONTENT: 中控纵向树形展示 (环境 -> 探针 -> 接口) */}
                  {dropdownTab === 'controller' && (
                    <div className="py-2 max-h-[350px] overflow-y-auto">
                      {controllerTree.map((node) => renderVerticalTreeNode('controller', node, 0))}
                    </div>
                  )}

                  {/* TAB 3 CONTENT: 探针分析纵向树形展示 (探针分组配置：产品/交行VIP/升级环境 -> DataCenter探针 -> 接口) */}
                  {dropdownTab === 'probeGroup' && (
                    <div className="py-2 max-h-[350px] overflow-y-auto">
                      {probeTree.map((node) => renderVerticalTreeNode('probe', node, 0))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* ========================================================= */}
            {/* SEARCH RESULTS SECTION                                    */}
            {/* ========================================================= */}
            {session && error && <div className="text-xs text-red-500 mt-1">{error}</div>}
            <div className="mt-5 border border-[#e5e7eb] rounded-xs overflow-hidden shadow-xs bg-white">
              {/* History Search Record Tag Bar */}
              <div className="px-4 py-2 bg-[#f8fafc] border-b border-[#e5e7eb] flex items-center justify-between text-xs text-slate-600">
                <div className="flex items-center gap-2 min-w-0 overflow-x-auto whitespace-nowrap">
                  <span className="text-slate-500 font-normal">历史记录：</span>
                  {history.map((h,index)=>(
                    <React.Fragment key={index}>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-white border border-[#d1d5db] rounded text-slate-700 text-xs">
                      <button className="cursor-pointer hover:text-sky-500" title="恢复检索条件" onClick={()=>replay(h)}>
                        {h.q.length===4?h.tab.toUpperCase()+' '+(h.q[0]||'*')+':'+(h.q[1]||'*')+' → '+(h.q[2]||'*')+':'+(h.q[3]||'*'):(h.tab==='ip'?'IP会话 ':'')+h.q[0]}
                      </button>
                      <button
                        type="button"
                        onClick={() => setHistory(prev=>prev.filter((_,i)=>i!==index))}
                        className="hover:text-red-500 text-slate-400 cursor-pointer"
                        title="删除该条历史"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span></React.Fragment>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setHistory([])}
                  className="text-slate-400 hover:text-red-500 p-1 cursor-pointer transition-colors"
                  title="清空历史记录"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Multi-Controller Result Tabs Bar (Light-colored Tab Style) */}
              <div className="bg-[#f5f7fa] px-3 pt-2 flex items-center justify-between border-b border-[#e5e7eb]">
                <div className="flex items-center gap-1.5 overflow-x-auto">
                  {groups.map((ctrl) => {
                    const isActive = ctrl.id === activeResultCtrlId;

                    return (
                      <div
                        key={ctrl.id}
                        onClick={() => setActiveResultCtrlId(ctrl.id)}
                        className={`flex items-center gap-2 px-3.5 py-2 text-xs rounded-t cursor-pointer transition-all ${
                          isActive
                            ? 'bg-white text-slate-800 font-medium border-t-2 border-t-[#0091ff] border-x border-[#e5e7eb] -mb-[1px] shadow-2xs'
                            : 'bg-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-200/50'
                        }`}
                      >
                        {/* Controller link icon */}
                        <svg
                          className={`w-3.5 h-3.5 ${isActive ? 'text-[#0091ff]' : 'text-slate-400'}`}
                          viewBox="0 0 16 16"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.6"
                        >
                          <rect x="2" y="3" width="12" height="9" rx="1.5" />
                          <path d="M5 12v2h6v-2" />
                          <path d="M5 6h2v3H5z" fill="currentColor" stroke="none" />
                          <path d="M9 6h2v3H9z" fill="currentColor" stroke="none" />
                        </svg>

                        <span>{ctrl.name}</span>

                        {/* Result Count Badge */}
                        <span
                          className={`px-1.5 py-0.2 rounded-full text-[11px] tabular-nums font-medium ${
                            isActive ? 'bg-[#0091ff] text-white' : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {ctrl.count}
                        </span>

                        {/* Close Tab Icon */}
                        <button
                          type="button"
                          onClick={(e) => handleCloseResultTab(ctrl.id, e)}
                          className="ml-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                          title="关闭此中控结果"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {session?<Sessions controller={currentResultCtrl.name} key={activeTab+JSON.stringify(query)+visibleItems.map(x=>x.id).join()} tcp={activeTab==='tcp'} query={query} kind={kind} items={visibleItems}/>:<>
              {/* Table Body (Tall Enterprise Table with Comfortably Padded Rows) */}
              <div className="overflow-x-auto bg-white min-h-[500px]">
                <table className="w-full text-left border-collapse text-xs whitespace-nowrap">
                  <thead>
                    <tr className="bg-[#fcfdfe] text-slate-600 border-b border-[#e5e7eb] font-medium select-none">
                      <th className="py-3 px-3 w-10 text-center">
                        <input
                          type="checkbox"
                          checked={
                            currentTableRows.length > 0 &&
                            selectedRowIds.length === currentTableRows.length
                          }
                          onChange={handleSelectAllRows}
                          className="rounded-xs text-[#0091ff] focus:ring-0 cursor-pointer w-3.5 h-3.5 border-slate-300"
                        />
                      </th>

                      {/* 对象信息 (Analysis Group Name) */}
                      <th className="py-3 px-3 min-w-[240px] text-slate-700">
                        <div className="flex items-center gap-1">
                          <span>对象信息 (分析组名称)</span>
                        </div>
                      </th>

                      {/* 主机IP */}
                      <th
                        onClick={() => handleSort('ip')}
                        className="py-2.5 px-3 cursor-pointer hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex items-center gap-1">
                          <span>主机IP</span>
                          <ArrowUpDown className="w-3 h-3 text-slate-400" />
                        </div>
                      </th>


                      {/* 总流量 */}
                      <th
                        onClick={() => handleSort('totalFlow')}
                        className="py-2.5 px-3 cursor-pointer hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex items-center gap-1">
                          <span>总流量</span>
                          <ArrowUpDown className="w-3 h-3 text-slate-400" />
                        </div>
                      </th>

                      {/* 速率 */}
                      <th
                        onClick={() => handleSort('speed')}
                        className="py-2.5 px-3 cursor-pointer hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex items-center gap-1">
                          <span>速率</span>
                          <ArrowUpDown className="w-3 h-3 text-slate-400" />
                        </div>
                      </th>

                      {/* 数据包数 */}
                      <th
                        onClick={() => handleSort('packetCount')}
                        className="py-2.5 px-3 cursor-pointer hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex items-center gap-1">
                          <span>数据包数</span>
                          <ArrowUpDown className="w-3 h-3 text-slate-400" />
                        </div>
                      </th>

                      {/* 平均包率 */}
                      <th
                        onClick={() => handleSort('avgPacketRate')}
                        className="py-2.5 px-3 cursor-pointer hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex items-center gap-1">
                          <span>平均包率</span>
                          <ArrowUpDown className="w-3 h-3 text-slate-400" />
                        </div>
                      </th>

                      {/* 网络时延 */}
                      <th
                        onClick={() => handleSort('networkLatency')}
                        className="py-2.5 px-3 cursor-pointer hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex items-center gap-1">
                          <span>网络时延</span>
                          <ArrowUpDown className="w-3 h-3 text-slate-400" />
                        </div>
                      </th>

                      {/* 响应时间-服务器 */}
                      <th
                        onClick={() => handleSort('serverRespTime')}
                        className="py-2.5 px-3 cursor-pointer hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex items-center gap-1">
                          <span>响应时间-服务器</span>
                          <ArrowUpDown className="w-3 h-3 text-slate-400" />
                        </div>
                      </th>

                      {/* 会话状态 */}
                      <th
                        onClick={() => handleSort('status')}
                        className="py-2.5 px-3 cursor-pointer hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex items-center gap-1">
                          <span>会话状态</span>
                          <ArrowUpDown className="w-3 h-3 text-slate-400" />
                        </div>
                      </th>

                      {/* 会话开始时间 */}
                      <th
                        onClick={() => handleSort('startTime')}
                        className="py-2.5 px-3 cursor-pointer hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex items-center gap-1">
                          <span>会话开始时间</span>
                          <ArrowUpDown className="w-3 h-3 text-slate-400" />
                        </div>
                      </th>

                      {/* 最后更新时间 */}
                      <th
                        onClick={() => handleSort('lastUpdated')}
                        className="py-2.5 px-3 cursor-pointer hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex items-center gap-1">
                          <span>最后更新时间</span>
                          <ArrowUpDown className="w-3 h-3 text-slate-400" />
                        </div>
                      </th>

                      {/* 站点 */}
                      <th
                        onClick={() => handleSort('site')}
                        className="py-2.5 px-3 cursor-pointer hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex items-center gap-1">
                          <span>站点</span>
                          <ArrowUpDown className="w-3 h-3 text-slate-400" />
                        </div>
                      </th>

                      {/* 操作 */}
                      <th className="py-3 px-4 text-center">
                        <span>操作</span>
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#f0f2f5] text-slate-700">
                    {currentTableRows.length > 0 ? (
                      currentTableRows.map((row) => {
                        const isChecked = selectedRowIds.includes(row.id);

                        return (
                          <tr
                            key={row.id}
                            className={`hover:bg-blue-50/20 transition-colors ${
                              isChecked ? 'bg-blue-50/30' : ''
                            }`}
                          >
                            {/* Checkbox */}
                            <td className="py-4 px-3 text-center">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => handleToggleRow(row.id)}
                                className="rounded-xs text-[#0091ff] focus:ring-0 cursor-pointer w-3.5 h-3.5 border-slate-300"
                              />
                            </td>

                            {/* 对象信息 (Analysis Group Name with blue link pin icon) */}
                            <td className="py-4 px-3 font-normal text-slate-800">
                              <div className="flex items-center gap-2">
                                <svg
                                  className="w-3.5 h-3.5 text-[#0091ff] shrink-0"
                                  viewBox="0 0 16 16"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.8"
                                >
                                  <circle cx="3" cy="12" r="1.8" fill="currentColor" />
                                  <circle cx="3" cy="4" r="1.8" fill="currentColor" />
                                  <circle cx="12" cy="8" r="1.8" fill="currentColor" />
                                  <path d="M3 6v4M5 4.5l5 2.5M5 11.5l5-2.5" stroke="currentColor" strokeWidth="1.4" />
                                </svg>
                                <span className="font-medium text-slate-800 hover:text-[#0091ff] cursor-pointer">
                                  {row.displayName || row.name}
                                </span>
                              </div>
                            </td>

                            {/* 主机IP */}
                            <td className="py-4 px-3 font-semibold text-slate-900 tabular-nums">
                              {row.ip || '172.17.3.2'}
                            </td>


                            {/* 总流量 */}
                            <td className="py-4 px-3 font-mono text-slate-800 tabular-nums">
                              {row.totalFlow || '13.11 MB'}
                            </td>

                            {/* 速率 */}
                            <td className="py-4 px-3 font-mono text-slate-800 tabular-nums">
                              {row.speed || '366.59 Kbps'}
                            </td>

                            {/* 数据包数 */}
                            <td className="py-4 px-3 font-mono text-slate-800 tabular-nums">
                              {(row.packetCount || 33517).toLocaleString()}
                            </td>

                            {/* 平均包率 */}
                            <td className="py-4 px-3 font-mono text-slate-800 tabular-nums">
                              {row.avgPacketRate || '111.72 pps'}
                            </td>

                            {/* 网络时延 */}
                            <td className="py-4 px-3 font-mono text-slate-800 tabular-nums">
                              {row.networkLatency || '4.09 ms'}
                            </td>

                            {/* 响应时间-服务器 */}
                            <td className="py-4 px-3 font-mono text-slate-800 tabular-nums">
                              {row.serverRespTime || '50.09 ms'}
                            </td>

                            {/* 会话状态 (Green 活跃 badge) */}
                            <td className="py-4 px-3">
                              <span className="inline-flex items-center justify-center bg-[#00b42a] text-white text-[11px] font-medium px-3 py-0.5 rounded-xs shadow-2xs">
                                {row.status || '活跃'}
                              </span>
                            </td>

                            {/* 会话开始时间 */}
                            <td className="py-4 px-3 font-mono text-slate-600 text-[11px] tabular-nums">
                              {row.startTime || '2026-11-04 09:35:32.144030'}
                            </td>

                            {/* 最后更新时间 */}
                            <td className="py-4 px-3 font-mono text-slate-600 text-[11px] tabular-nums">
                              {row.lastUpdated || '2026-11-04 17:05:59.991396'}
                            </td>

                            {/* 站点 */}
                            <td className="py-4 px-3 text-slate-600">
                              {row.site || 'Server172.17'}
                            </td>

                            {/* 操作 (Download Packet, Jump Arrow) */}
                            <td className="py-4 px-4 text-center">
                              <div className="flex items-center justify-center gap-3 text-slate-500">
                                <button
                                  type="button"
                                  className="hover:text-[#0091ff] p-0.5 transition-colors cursor-pointer"
                                  title="下载数据包 (PCAP)"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  className="hover:text-[#0091ff] p-0.5 transition-colors cursor-pointer"
                                  title="跳转关联拓扑"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={14} className="py-8 text-center text-slate-400">
                          暂无匹配的数据，请在下拉框中选择分析组或输入关键字进行搜索
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Table Summary Footer */}
              <div className="px-4 py-2 bg-[#fcfdfe] border-t border-[#e5e7eb] flex items-center justify-between text-xs text-slate-500">
                <span>
                  当前中控展示 {currentTableRows.length} 条记录 (已勾选 {selectedRowIds.length} 项)
                </span>
                <div className="flex items-center gap-2 text-slate-400 text-xs">
                  <span>每页 10 条</span>
                  <span>1 / 1 页</span>
                </div>
              </div>
              </>}
            </div>
          </div>

          {/* Bottom Right Floating Badge (Language / Translation toggle) */}
          <div className="fixed bottom-6 right-6 z-30">
            <button
              type="button"
              className="w-8 h-8 rounded-full bg-[#fde8e8] border border-[#fca5a5] text-[#e02424] flex items-center justify-center shadow-xs hover:opacity-90 transition-opacity cursor-default"
              title="切换语言"
            >
              <span className="text-[11px] font-bold tracking-tighter">中/A</span>
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}

import {ArrowRight,Plug,SlidersHorizontal,Bot,ScanSearch} from 'lucide-react'
const fields=['源IP','源端口','目的IP','目的端口']
function Sessions({tcp,query,kind,items,controller}:{controller:string,tcp:boolean,query:string[],kind:string,items:(TreeNode & {rank:number})[]}){
 const labels=['对象信息',kind,...fields,'分析','应用名称','链路','会话状态','流量','速率','数据包数','平均包长',...(tcp?['请求数','零窗口包数','重传包数']:[])]
 const [hidden,hide]=useState<number[]>([])
 const [menu,show]=useState(false)
 const [sort,order]=useState([10,-1])
 const [chosen,setChosen]=useState<string[]>([])
 function select(ids:string[]){warn("");setChosen(ids)}
 const [action,open]=useState<{type:string,data:string[]}|null>(null)
 const [linked,link]=useState<string[]|null>(null)
 const [notice,warn]=useState('')
 function operate(type:string,data:string[]){
   show(false)
   if(type==='跳转至智溯'){
     const url=localStorage.getItem('cms.zhisu')
     if(url&&/^https?:\/\//i.test(url)){window.open(url,'_blank','noopener,noreferrer');return}
   }
   open({type,data})
 }
 const rows=sessionRows(items,tcp,query).sort((a,b)=>{
 const x=a.data[sort[0]],y=b.data[sort[0]]
 return sort[1]*(sort[0]>=10?parseFloat(x)-parseFloat(y):x.localeCompare(y,'zh',{numeric:true}))
 })

 const exportRows=(list:typeof rows)=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\ufeff'+[labels,...list.map(r=>r.data)].map(row=>row.filter((_,k)=>k!==6).map(v=>'"'+v.replaceAll('"','""')+'"').join(',')).join('\n')],{type:'text/csv'}))
 a.download=(tcp?'TCP':'UDP')+'会话.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
 return <section className="text-xs text-[#555] relative">
 <div className="flex items-center gap-4 h-9 px-4">
 <button className="flex items-center gap-1 cursor-pointer hover:text-sky-500" onClick={()=>show(!menu)}><SlidersHorizontal size={14} color="#0091ff"/>选择KPI<ChevronDown size={12}/></button>
 {tcp&&<button className="flex items-center gap-1 shrink-0 text-[#0091ff] cursor-pointer hover:text-sky-500" onClick={()=>{show(false);if(chosen.length!==1){warn('请选择一条会话进行关联');return}warn('');link(rows.find(r=>r.id===chosen[0])!.data)}}><Combine size={15} color="#0091ff"/>全息会话关联</button>}
 {tcp&&notice&&<span role="alert" className="text-orange-600">{notice}</span>}
 {menu&&<div className="absolute top-8 left-0 z-30 bg-white shadow-lg border border-gray-200 p-3 grid gap-2">{labels.map((v,k)=>k>=9&&<label key={k} className="flex items-center gap-2"><input type="checkbox" checked={!hidden.includes(k)} onChange={()=>hide(hidden.includes(k)?hidden.filter(x=>x!==k):[...hidden,k])}/>{v}</label>)}</div>}
 {chosen.length>0&&<button className="text-sky-500 cursor-pointer" onClick={()=>exportRows(rows.filter(r=>chosen.includes(r.id)))}>导出已选（{chosen.length}）</button>}
 <span className="ml-auto shrink-0 text-slate-400">共 {rows.length} 条</span>
 </div>
 <div className="overflow-auto border border-gray-200 max-h-[calc(100vh-365px)] min-h-40" onClick={()=>show(false)}>
 <table className="w-full whitespace-nowrap text-left select-text">
 <thead className="sticky top-0 bg-white z-10 shadow-[0_1px_#bcc9d8]"><tr>
 <th className="px-2"><input type="checkbox" aria-label="全选会话" checked={!!rows.length&&chosen.length===rows.length} onChange={e=>select(e.target.checked?rows.map(r=>r.id):[])}/></th>
 {labels.map((v,k)=>k!==6&&!hidden.includes(k)&&<th key={k} className="h-9 px-2 font-medium text-gray-800"><button className="flex gap-1 items-center cursor-pointer hover:text-sky-500" disabled={k===6} onClick={()=>order([k,k===sort[0]?-sort[1]:1])}>{v}{k!==6&&(sort[0]===k?(sort[1]>0?<ChevronUp size={12}/>:<ChevronDown size={12}/>):<ArrowUpDown size={10} color="#94a3b8"/>)}</button></th>)}
 <th className="sticky right-0 bg-white px-4 font-medium text-center">操作</th></tr></thead>
 <tbody>{rows.map(({id,data})=><tr key={id} className={chosen.includes(id)?'bg-sky-50':'odd:bg-white even:bg-[#f8f8f8] hover:bg-sky-50'}>
 <td className="px-2"><input type="checkbox" checked={chosen.includes(id)} onChange={e=>select(e.target.checked?[...chosen,id]:chosen.filter(x=>x!==id))}/></td>
 {data.map((v,k)=>k!==6&&!hidden.includes(k)&&<td className="px-2 h-[30px]" key={k}>
 {k===0?<span className="flex items-center gap-1"><Plug color="#39acff" size={14}/>{v}</span>:k===9?<span className="block rounded-xs text-white text-center leading-[23px] min-w-[72px]" style={{background:v==='活跃'?'#00c428':'#aaa'}}>{v}</span>:v}</td>)}
 <td className="sticky right-0 bg-inherit px-4"><div className="flex gap-2.5 text-[#666]">{actions.slice(1).map(([title,Icon])=><button key={title} title={title} className="hover:text-sky-500 cursor-pointer" onClick={()=>operate(title,data)}><Icon size={16}/></button>)}</div></td>
 </tr>)}</tbody></table>
 {!rows.length&&<div className="py-12 text-center text-slate-400">{items.length?'未找到匹配的会话，请调整检索条件':'请先选择分析对象'}</div>}
 </div>
 {tcp&&linked&&<Association controller={controller} d={linked} rows={rows.map(r=>r.data)} close={()=>link(null)} operate={operate}/>}
 {action&&<Packet {...action} close={()=>open(null)}/>}
 </section>
}

function sessionRows(items:(TreeNode & {rank:number})[],tcp:boolean,query:string[]){
 return items.flatMap((o,i)=>Array.from({length:8},(_,j)=>{
   const n=j*25+o.rank
   const src=j===7?'172.17.3.2':'172.17.3.87'
   const dst=j===6?'172.17.3.8':'172.17.3.3'
   const port=(tcp?[5432,9848,9848,9848,8123,5432,443,80]:[53,123,443,53,161,514,53,123])[n%8]
   const app=tcp?(port===5432?'pgsql_l7':port===443?'HTTPS':port===80?'HTTP':'TCP_Other'):({53:'DNS',123:'NTP',443:'QUIC',161:'SNMP',514:'Syslog'}[port])
   const flow=[196.41,52.08,50.99,50.51,45.93,18.56][n]??(13.58/(1+(n-6)*.04))
   const packets=[306,491,499,492,73,41][n]??(59+n%13)
   const obj=o.type==='group'?(o.controllerName||'') : o.name+' / '+o.link?.split('(')[0]
   const data=[obj,o.type==='group'?o.name:o.controllerName||'',src,String([39288,38550,38570,58282,50720,39300][n]??33000+n),dst,String(port),'',app||'',o.link||'',n<6?'活跃':tcp?'FIN结束':'已超时',flow.toFixed(2)+' KB',(flow*8/300).toFixed(2)+' Kbps',String(packets),Math.round(flow*1024/packets)+' B',String(Math.ceil(packets/4)),'0',String(n%11===9?1:0)].slice(0,tcp?17:14)
   return {id:o.id+j,data}
 })).filter(r=>query.every((q,i)=>!q||r.data[i+2]===q))
}

import {Combine,Download as Tray,Forward,PanelLeftClose,RotateCw,ArrowLeft as Back,ZoomIn,Maximize,Minimize,Network as PathIcon} from 'lucide-react'
function Decode({size=16}){
 return <svg width={size} height={size} viewBox="0 0 18 18" fill="none" stroke="currentColor"><circle cx="7.5" cy="7.5" r="6.4"/><path d="M12 12l5 5M4 5h1v3m5 0h1v3"/><text x="4" y="11" fontSize="5" stroke="none" fill="currentColor">0</text><text x="9" y="7" fontSize="5" stroke="none" fill="currentColor">0</text></svg>
}
const actions=[['快速解码',Decode],['下载数据包',PackageIcon],['跳转至智溯',Forward]] as const
function PackageIcon({size=16}){
 return <svg width={size} height={size} viewBox="0 0 16 16" stroke="currentColor" fill="none"><path d="M1 10l2-8h10l2 8M8 4v5M6 7l2 2 2-2"/><path fill="currentColor" d="M1 10h4l1 2h4l1-2h4v4H1z"/></svg>
}
function Modal({close,children,drawer=false}:any){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const el=ref.current!;el.showModal();return ()=>el.close()},[])
 return <dialog ref={ref} onCancel={close} onClick={e=>{if(e.target===ref.current)close()}} className={'cmsModal text-xs text-[#333] bg-transparent backdrop:bg-black/45 '+(drawer?'cmsDrawer':'m-auto w-[630px] rounded-md shadow-xl')}>{children}</dialog>
}
function Packet({type,data:d,close}:any){
 const down=type==='下载数据包',jump=type==='跳转至智溯'
 const names=['接口','VLAN','应用',...fields,'开始时间','结束时间',...(down?['裁剪长度']:[])]
 const [vals,change]=useState([d[0].includes(' / ')?d[0]:'接口1 / DataCenter-SH',d[8],d[7],...d.slice(2,6),'2026-12-16 16:41:00:000','2026-12-16 16:44:24:076','128'])
 const [msg,set]=useState('')
 return <Modal close={close}><form className="bg-white p-5" onSubmit={e=>{e.preventDefault()
 if(jump){const url=String(new FormData(e.currentTarget).get('url'));if(!/^https?:\/\//i.test(url))return set('请输入 HTTP 或 HTTPS 地址');localStorage.setItem('cms.zhisu',url);window.open(url,'_blank','noopener,noreferrer');close();return}
 set(down?'当前为离线预览，未连接数据包下载服务。':'当前为离线预览，未连接在线解码服务。')
 }}>
 <header className="flex justify-between mb-7"><strong className="text-sm">{down?'数据包下载':type}</strong><button type="button" aria-label="关闭" onClick={close}><X size={15}/></button></header>
 {jump?<label>智溯入口地址<input required type="url" name="url" placeholder="https://" className="ml-3 w-3/4 border border-gray-300 p-2"/></label>:<div className="grid grid-cols-2 gap-x-8 gap-y-5">
 {names.map((n,i)=><label className="flex items-center gap-1 min-w-0" key={n}><span style={{width:down?72:61}}>{n}</span>
 <span className="flex h-6 items-center border border-[#ddd] rounded-[3px] px-2 min-w-0 flex-1 focus-within:border-sky-400 gap-1">
 {i>=7&&i<=8&&<Clock size={12} color="#aaa"/>}
 {i<3?<select aria-label={n} className={'min-w-0 flex-1 outline-none '+(i===2||i===1&&!down?'text-[#687c99] bg-sky-50':'')} value={vals[i]} onChange={e=>change(vals.map((v,j)=>i===j?e.target.value:v))}>{[...new Set([i===0?d[0].includes(' / ')?d[0]:'接口1 / DataCenter-SH':i===1?d[8]:d[7],'全部'])].map(v=><option key={v}>{v}</option>)}</select>:<input aria-label={n} className="flex-1 w-0 outline-none select-text" type={i===9?'number':'text'} min="1" value={vals[i]} onChange={e=>change(vals.map((v,j)=>i===j?e.target.value:v))}/>}
 </span>{i===9&&'字节'}</label>)}</div>}
 <footer className="mt-11 flex justify-end items-center gap-3"><span className="text-slate-500">{msg}</span><button className="primary">{jump?'保存并跳转':down?'下载':'在线解码'}</button></footer>
 </form></Modal>
}
import {Gauge,Database,Layers} from 'lucide-react'
function Association({d,rows,close,operate,controller}:any){
 const [tool,setTool]=useState(''),[omit,setOmit]=useState<number[]>([]),[packetView,packets]=useState(false)
 const metrics=[['流量',10],['速率',11],['数据包数',12],['平均包长',13],['会话状态',9]] as const
 const visible=metrics.filter(([,k])=>!omit.includes(k))
 const [pane,resizePane]=useState(240)
 const grab=useRef(0)
 const [fold,toggle]=useState(false),[side,sidebar]=useState(true),[zoom,scale]=useState(100),[term,search]=useState(''),[full,expand]=useState(false)
 const links=Array.from(new Set<string>([...rows.map((r:string[])=>r[8]),'V1(V1)','V7','Internet Gateway(V1001)','Business Zone 2(V1002)','Business Zone 1(V1004)','Link LB(V1005)','V16777215',...[1,2,3,8,100,601,618,660,687,697,701,705,1001].map(n=>'V'+n)]))
 const [checked,check]=useState<string[]>([d[8]]),[path,setPath]=useState<string[]>([d[8]])
 const [active,pick]=useState(d[8])
 const data=path.map(l=>l===d[8]?d:rows.find((r:string[])=>r[8]===l)||d.map((v:string,i:number)=>i===8?l:v))
 const focus=data[path.indexOf(active)]||d
 const iface=d[0].includes(' / ')?d[0]:'接口1 / DataCenter-SH'
 const labelFor=(l:string)=>l+' / '+iface+' / '+controller
 const visibleLinks=links.filter(l=>labelFor(l).toLowerCase().includes(term.toLowerCase()))
 const selectable=visibleLinks.filter(l=>l!==d[8])
 const selectedCount=selectable.filter(l=>checked.includes(l)).length
 const linkName=(l:string)=><span className="controllerLink" title={labelFor(l)}><span className="truncate">{l} / {iface}</span><span className="controllerSuffix"> / {controller}</span></span>
 function add(front:boolean){
 const next=links.find(l=>checked.includes(l)&&!path.includes(l))||links.find(l=>!path.includes(l))
 if(next){setPath(front?[next,...path]:[...path,next]);if(!checked.includes(next))check([...checked,next]);pick(next)}
 }
 if(fold)return <button className="handle fixed top-12 right-0 z-50" onClick={()=>toggle(false)}>全息会话关联</button>
 return <Modal drawer close={close}><div className="absolute inset-y-0 right-0 left-7 bg-white shadow-2xl flex flex-col pl-5 pr-2">
 <button className="handle absolute top-10 -left-7" onClick={()=>toggle(true)}>全息会话关联</button>
 <header className="flex items-center h-11 shrink-0 gap-5"><strong className="mr-auto text-sm">全息会话关联</strong><button className="flex gap-1" onClick={()=>toggle(true)}><PanelLeftClose size={14}/>收起弹窗</button><button aria-label="关闭关联" className="border-l border-gray-200 px-3" onClick={close}><X size={15}/></button></header>
 <div className="flex flex-1 min-h-0 pb-2">
 {side&&<><aside style={{width:pane,maxWidth:'max(220px, 55%)'}} className="linkPane shrink-0 pr-3 overflow-auto">
 <div className="flex gap-1 items-center h-8 text-slate-600"><PathIcon color="#0091ff" size={14}/><b className="min-w-0 flex-1">{linkName(d[8])}</b><button title="隐藏链路" onClick={()=>sidebar(false)}><PanelLeftClose size={14}/></button></div>
 <div className="flex gap-2 my-3 flex-wrap"><button className="primary flex gap-1 items-center" onClick={()=>{setPath(checked);pick(d[8])}}><Combine size={13}/>基础关联</button><button className="flex items-center gap-1 px-5 bg-gray-100 rounded-xs" onClick={()=>{check([d[8]]);setPath([d[8]]);pick(d[8]);search('');scale(100)}}><RotateCw size={13}/>重置</button></div>
 <label className="border border-gray-200 h-6 rounded-xs flex items-center px-2 gap-2"><Search size={13} color="#aaa"/><input placeholder="搜索" value={term} className="outline-none" onChange={e=>search(e.target.value)}/></label>
 <div className="mt-4 mb-2 flex items-center gap-2">
 <label className="flex items-center gap-2">
 <input type="checkbox" disabled={!selectable.length}
 checked={selectedCount>0 && selectedCount===selectable.length}
 ref={el=>{if(el) el.indeterminate=selectedCount>0 && selectedCount<selectable.length}}
 onChange={e=>check(e.target.checked ? [...new Set([...checked,...selectable])] : checked.filter(l=>!selectable.includes(l)))}/>
 全选</label><span className="ml-auto">已选 {checked.length} 条链路</span>
 </div>
 {visibleLinks.map(l=><label key={l} className="flex gap-2 h-8 items-center"><input type="checkbox" checked={checked.includes(l)} disabled={l===d[8]} onChange={e=>check(e.target.checked?[...checked,l]:checked.filter(v=>v!==l))}/><Plug size={15} color="#0091ff"/>{linkName(l)}{l===d[8]&&<small className="query">查询链路</small>}</label>)}
 </aside>
 <div role="separator" aria-label="调整链路列表宽度" aria-orientation="vertical" title="左右拖动调整宽度，双击恢复默认" tabIndex={0}
 className="linkSplitter"
 onPointerDown={e=>{if(e.button!==0)return;const el=e.currentTarget;grab.current=e.clientX-el.previousElementSibling!.getBoundingClientRect().width;el.setPointerCapture(e.pointerId)}}
 onPointerMove={e=>{const el=e.currentTarget;if(el.hasPointerCapture(e.pointerId))resizePane(Math.round(Math.max(220,Math.min(el.parentElement!.clientWidth*.55,e.clientX-grab.current))))}}
 onDoubleClick={()=>resizePane(240)}
 onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();const el=e.currentTarget;resizePane(Math.max(220,Math.min(el.parentElement!.clientWidth*.55,el.previousElementSibling!.clientWidth+(e.key==='ArrowLeft'?-16:16))))}}}
 /></>}
 <div className="flex-1 min-w-0 flex flex-col overflow-auto">
 <div className="flex items-center gap-3 h-11 shrink-0 text-slate-600">{!side&&<button onClick={()=>sidebar(true)}>显示链路</button>}<b>会话路径</b></div>
 <div className={'relative border border-[#ddd] bg-[#f5f7fa] shrink-0 '+(full?'flex-1':'h-[36vh] min-h-[290px]')}>
 <div className="overflow-auto h-full"><div className="flex w-max items-center pt-14 pl-24 pr-16 pb-10" style={{zoom:zoom/100}}>
 {data.map((r:string[],i:number)=><React.Fragment key={r[8]}>{i>0&&<div className="w-16 border-t border-sky-400"/>}
 <div className="relative w-[220px]">
 <small className="query absolute right-0 -top-6">{r[8]===d[8]?'查询链路':r[8]}</small>
 <button onClick={()=>pick(r[8])} className="bg-white shadow-md border w-full relative" style={{borderColor:active===r[8]?'#00ba42':'#aab9cf'}}>
 <span className="absolute -left-5 top-0 rounded-full bg-white ring-4 ring-green-100 border border-green-500 p-2"><Server color="#0091ff" size={20}/></span>
 <b className="flex justify-between pl-9 pr-5 py-1.5 text-white" style={{background:active===r[8]?'#00b63f':'#6992bf'}}>{r[7]}<span>{i+1}</span></b>
 <span className="grid grid-cols-2">{[r[10],r[11],'0','171.25 μs'].map((v,j)=><span key={j} className="py-2 border-b border-r border-slate-100">{v}<span className="block text-gray-400 mt-1">{['流量','速率','建连失败数','响应时间-服务器'][j]}</span></span>)}</span>
 </button>
 <div className="flex justify-between mt-3 text-sky-500"><button className="bg-blue-100 rounded-full px-2 py-1" onClick={()=>add(true)}>← 向前关联</button><button className="bg-blue-100 rounded-full px-2 py-1" onClick={()=>add(false)}>向后关联 →</button></div>
 </div></React.Fragment>)}
 </div></div>
 <button title="切换视图大小" className="absolute right-4 top-1/3 bg-white border border-gray-300 p-2" onClick={()=>expand(!full)}>{full?<Minimize size={14}/>:<Maximize size={14}/>}</button>
 <div className="absolute right-5 bottom-5 flex gap-2 items-center text-lg"><button onClick={()=>scale(Math.max(50,zoom-10))}>−</button><input type="range" min="50" max="150" value={zoom} onChange={e=>scale(+e.target.value)}/><button onClick={()=>scale(Math.min(150,zoom+10))}>＋</button></div>
 </div>
 {!full&&<><div className="assocTools relative flex items-center h-12 shrink-0 gap-3 whitespace-nowrap" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setTool('')}} onKeyDown={e=>{if(e.key==='Escape'&&tool){e.preventDefault();setTool('')}}}>
 {actions.slice(0,2).map(([t,I])=><button key={t} onClick={()=>{setTool('');operate(t,focus)}}><I size={14}/>{t==='快速解码'?t:'数据包下载'}</button>)}
 <button aria-expanded={tool==='kpi'} onClick={()=>setTool(tool==='kpi'?'':'kpi')}><Gauge size={14}/>选择KPI</button>
 <button onClick={()=>{setTool('');packets(true)}}><Database size={14}/>逐包分析</button>
 <button aria-expanded={tool==='menu'} onClick={()=>setTool(tool==='menu'?'':'menu')}><Layers size={14}/>菜单<ChevronDown size={11} color="#94a3b8"/></button>
 {tool&&<div className="absolute top-9 z-20 bg-white border border-gray-200 rounded shadow-lg p-2 grid gap-2 min-w-32 max-h-40 overflow-auto" style={{left:tool==='kpi'?'min(190px, 55%)':'min(335px, 65%)'}}>
 {tool==='kpi'?metrics.map(([n,k])=><label key={k} tabIndex={-1} className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={!omit.includes(k)} onChange={()=>setOmit(omit.includes(k)?omit.filter(i=>i!==k):[...omit,k])}/>{n}</label>):<>
 <button onClick={()=>{setTool('');setOmit([])}}>恢复默认列</button>
 <button onClick={()=>{setTool('');operate('跳转至智溯',focus)}}>跳转至智溯</button></>}
 </div>}
 </div>
 {packetView&&<Modal close={()=>packets(false)}><div className="bg-white p-5"><header className="flex justify-between mb-4"><strong className="text-sm">逐包分析</strong><button aria-label="关闭逐包分析" onClick={()=>packets(false)}><X size={15}/></button></header>
 <p className="mb-3">{focus[8]}　{focus[2]}:{focus[3]} → {focus[4]}:{focus[5]}</p>
 <table className="w-full text-left"><thead className="bg-gray-100"><tr>{['序号','相对时间','源IP','目的IP','协议','包长'].map(n=><th className="p-2 font-medium" key={n}>{n}</th>)}</tr></thead>
 <tbody>{[0,0.24,0.42,1.56,2.1,2.36].map((t,i)=><tr key={i} className="border-b border-gray-100"><td className="p-2">{i+1}</td><td>{t} ms</td><td>{focus[i%2?4:2]}</td><td>{focus[i%2?2:4]}</td><td>{focus.length===17?'TCP':'UDP'}</td><td>{[74,82,66,182,460,96][i]} B</td></tr>)}</tbody></table>
 <p className="mt-4 text-slate-500">离线示例，仅展示 6 个模拟数据包。</p></div></Modal>}

 <div className="flex-1 border border-gray-200 overflow-auto min-h-32"><table className="whitespace-nowrap w-full text-left"><thead className="bg-[#f8f8f8]"><tr>{['链路名称',...fields,...visible.map(([n])=>n)].map(n=><th className="font-normal px-4 h-9" key={n}>{n}</th>)}</tr></thead><tbody>{data.map((r:string[],i:number)=><tr key={r[8]} className="h-14 border-t border-gray-200 cursor-pointer hover:bg-blue-50" onClick={()=>pick(r[8])}><td className="px-4"><input type="radio" readOnly checked={active===r[8]}/>　<b className="bg-green-600 text-white px-1">{i+1}</b>　{r[7]} / {r[8]} / {controller}　{r[8]===d[8]&&<small className="query">查询链路</small>}</td>{[2,3,4,5,...visible.map(([,k])=>k)].map(k=><td key={k} className="px-4">{r[k]}</td>)}</tr>)}</tbody></table></div></>}
 </div></div></div></Modal>
}
