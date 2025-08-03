export class User {
    userName: string;
    password: string;

    public getUserName(): string {
        return this.userName;
    }

    public getPassword(): string {
        return this.password;
    }

    public setUserName(userName: string): void {
        this.userName = userName;
    }

    public setPassword(password: string): void {
        this.password = password;
    }

}
