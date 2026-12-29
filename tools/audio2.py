import re
src=open("tools/audio.py").read();exec(src[:src.index("for i in range(3):save(f'clink")])

d=1.1;tt=t(d);f=np.interp(tt,[0,.3,.7,1.1],[210,330,260,180])*(1+.05*lp(R.normal(size=len(tt)),30)/.03*.3);x=(((np.cumsum(f)/SR)%1)<.12)*1.0;x=bp(x-x.mean(),350,2600)*np.sin(np.pi*np.minimum(1,tt/.95))**2*(.5+.5*(np.sin(2*np.pi*11*tt)>-.2))*.5;add(x,modal(.2,[120,260,510],[1,.6,.3],[.04,.03,.02])*.5,.86);save('door',room(x,.2,.4),.5)
d=6.0;n=int(d*SR);w=R.normal(size=n+SR);x=.5*bp(w,900,9000,1)+.35*lp(w,500)
for k in range(1500):add(x,np.sin(2*np.pi*R.uniform(900,3800)*t(.02))*np.exp(-t(.02)/.004)*R.uniform(.1,.9),R.uniform(0,d+.9))
f=np.linspace(0,1,SR);x[:SR]=x[:SR]*np.sqrt(f)+x[n:n+SR]*np.sqrt(1-f);x=x[:n];sf.write(O+'rain.wav',x/np.abs(x).max()*.6,SR)
