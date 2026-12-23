n<-150;Du<-.8;Dv<-.2;F_rate<-.0305;k_rate<-.063
U<-matrix(1,n,n);V<-matrix(0,n,n)
for(s in c(20,47,75,76,130)+1){r<-(s-5):(s+5);U[r,r]<-.5;V[r,r]<-.25}
laplacian <- function(M) {
  up<-M[c(n,1:(n-1)),];down<-M[c(2:n,1),];left<-M[,c(n,1:(n-1))];right<-M[,c(2:n,1)]
  ul<-up[,c(n,1:(n-1))];ur<-up[,c(2:n,1)];dl<-down[,c(n,1:(n-1))];dr<-down[,c(2:n,1)]
  0.2*(up+down+left+right)+0.05*(ul+ur+dl+dr)-M
}
for(i in 1:3000){uvv<-U*V^2
U<-U+(Du*laplacian(U)-uvv+F_rate*(1-U))
V<-V+(Dv*laplacian(V)+uvv-(F_rate+k_rate)*V)}
print(c(sum(U),sum(V),V[61,71],max(V)),digits=12)
n<-150;print(range(5:n-5))
