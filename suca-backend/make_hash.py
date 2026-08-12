from passlib.context import CryptContext

pwd = CryptContext(schemes=["bcrypt"], deprecated="auto")

print("Your hashed password is:\n")
print(pwd.hash("12340000"))
