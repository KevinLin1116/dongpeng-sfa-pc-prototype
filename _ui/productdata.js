/* 产品档案原型数据。正式接入后由产品主档 API 替换；本地演示变更保存在浏览器。 */
(function (global) {
  'use strict';
  var KEY = 'dp-sfa-product-archive-v1';
  var seed = [
    {id:'p-001',name:'星曜柔光釉面砖',model:'DFG801216',spec:'800 × 1200 mm',channels:['瓷砖'],status:'生效',theme:'tile',imageName:'星曜柔光釉面砖.jpg'},
    {id:'p-002',name:'云境大理石瓷砖',model:'YJ612016',spec:'600 × 1200 mm',channels:['瓷砖'],status:'生效',theme:'tile',imageName:'云境大理石瓷砖.jpg'},
    {id:'p-003',name:'雅奢智能坐便器',model:'W1183S',spec:'700 × 400 × 520 mm',channels:['卫浴'],status:'生效',theme:'bath',imageName:'雅奢智能坐便器.png'},
    {id:'p-004',name:'臻品岩板',model:'ZPYB1224',spec:'1200 × 2400 × 12 mm',channels:['瓷砖'],status:'失效',theme:'tile',imageName:'臻品岩板.jpg'},
    {id:'p-005',name:'轻奢台上盆组合',model:'QSTSP600',spec:'600 × 420 × 160 mm',channels:['卫浴'],status:'生效',theme:'bath',imageName:'轻奢台上盆.png'},
    {id:'p-006',name:'简雅墙地砖套系',model:'JY600X600',spec:'600 × 600 mm',channels:['瓷砖','卫浴'],status:'生效',theme:'tile',imageName:'简雅墙地砖.jpg'},
    {id:'p-007',name:'悦享淋浴花洒',model:'YX-LY880',spec:'冷热双控 / 300 mm 顶喷',channels:['卫浴'],status:'失效',theme:'bath',imageName:'悦享淋浴花洒.png'},
    {id:'p-008',name:'素色柔光砖',model:'SSRG8008',spec:'800 × 800 mm',channels:['瓷砖'],status:'生效',theme:'tile',imageName:'素色柔光砖.jpg'}
  ];
  function read() {
    try {
      var value = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (Array.isArray(value)) return value;
    } catch (e) {}
    return seed.map(function (p) { return Object.assign({}, p, {channels:p.channels.slice()}); });
  }
  var rows = read();
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(rows)); } catch (e) {} }
  global.ProductArchiveData = {
    all: function () { return rows.slice(); },
    get: function (id) { return rows.find(function (p) { return p.id === String(id); }) || null; },
    save: function (input) {
      var p = Object.assign({}, input);
      if (p.id) {
        var index = rows.findIndex(function (row) { return row.id === p.id; });
        if (index >= 0) rows[index] = Object.assign({}, rows[index], p);
        else return null;
      } else {
        p.id = 'p-' + String(Date.now()).slice(-8);
        rows.unshift(p);
      }
      persist();
      return this.get(p.id);
    }
  };
})(window);
