import ctypes as c,sys,re,json,subprocess,urllib.parse
SERVICE='Cindy.project-pricing.TikHub'
ACCOUNT='market'
BASE='https://api.tikhub.io/api/v1/xiaohongshu/app_v2/search_notes'

def read_key():
    lib=c.CDLL('/System/Library/Frameworks/Security.framework/Security')
    service,account=SERVICE.encode(),ACCOUNT.encode()
    size,ptr=c.c_uint32(),c.c_void_p()
    status=lib.SecKeychainFindGenericPassword(None,len(service),service,len(account),account,c.byref(size),c.byref(ptr),None)
    if status: return b''
    try: return c.string_at(ptr,size.value)
    finally: lib.SecKeychainItemFreeContent(None,ptr)

def main():
    key=read_key()
    if not re.fullmatch(rb'[A-Za-z0-9+/_=.-]{16,1024}',key):return {'available':False}
    if sys.argv[1]=='status':return {'available':True,'source':'mac-keychain'}
    url=BASE+'?'+urllib.parse.urlencode(dict(keyword=sys.argv[2]+'报价',page=1))
    dy=sys.argv[1]=='douyin'
    args=[]
    bili=sys.argv[1]=='bili'
    if bili:url='https://api.tikhub.io/api/v1/bilibili/web/fetch_general_search?'+urllib.parse.urlencode(dict(keyword=sys.argv[2]+'报价',page=1,page_size=20,order='totalrank'))
    if dy:
        url='https://api.tikhub.io/api/v1/douyin/search/fetch_video_search_v5'
        args=['-H','Content-Type: application/json','--data-raw',json.dumps(dict(keyword=sys.argv[2]+'报价',page=1,offset=0,search_id='',backtrace=''))]
    r=subprocess.run(['/usr/bin/curl','-q','-s','--max-time','16','--max-filesize','8000000','-H','@-','-w','%{http_code}',*args,url],input=b'Authorization: Bearer '+key+b'\n',stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,timeout=18)
    if r.returncode:return {'error':'TikHub 网络请求未完成，未自动重试'}
    status=int(r.stdout[-3:])
    if status!=200:return {'error':'TikHub HTTP '+str(status)+'，未取得行情，请切换来源'}
    data=json.loads(r.stdout[:-3]);code=str(data.get('code',200))
    if code!='200' or data.get('data') is None:return {'error':'TikHub 业务响应异常 '+(code if code.isdigit() else '')}
    notes=[];seen=set()
    def visit(x,parent='',depth=0):
        if depth>12 or len(notes)>=40:return
        if isinstance(x,list):
            for item in x:visit(item,parent,depth+1)
        elif isinstance(x,dict):
            nid=str(x.get('aweme_id') or x.get('item_id') or parent) if dy else str(x.get('note_id') or x.get('id') or parent)
            if bili:nid=str(x.get('bvid') or '')
            title=' '.join(x[k] for k in ('title','display_title','description','desc','content') if isinstance(x.get(k),str)).strip()
            if title and re.fullmatch('BV[A-Za-z0-9]{10}' if bili else '[0-9]{15,22}' if dy else '[a-f0-9]{24}',nid) and nid not in seen:
                notes.append(dict(note_id=nid,url='https://www.bilibili.com/video/'+nid if bili else 'https://www.douyin.com/video/'+nid if dy else '',title=title[:550],time=str(x.get('pubdate') or x.get('create_time') or x.get('time') or x.get('publish_time') or '')[:24]));seen.add(nid)
            for v in x.values():visit(v,nid,depth+1)
    visit(data['data']);return {'available':True,'notes':notes}
try:print(json.dumps(main(),ensure_ascii=True))
except Exception:print(json.dumps({'error':'TikHub 本地连接或数据解析失败'}))
