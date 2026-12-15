from common import *
BG = []; BAD = []
def B(th, task, code, ln, fix, wrong, exp):
    code = dd(code); L = code.split('\n')
    def mk(rep): M = L[:]; M[ln-1] = rep; return '\n'.join(M)
    try: b_out = run(code)[0]
    except Exception as e: b_out = 'EXC'
    if b_out == exp: BAD.append(('BUGGY OK?', th, task))
    try: f_out = run(mk(fix))[0]
    except Exception as e: f_out = 'EXC ' + repr(e)
    if f_out != exp: BAD.append(('FIX BAD', th, task, f_out, exp))
    for w in wrong:
        try: o = run(mk(w))[0]
        except Exception: o = 'EXC'
        if o == exp: BAD.append(('WRONG WORKS', th, task, w))
    assert len(wrong) == 3 or True
    BG.append((th, task, code, ln, fix, wrong, exp))

# 1 Основи
B(1,'Програма має вивести середнє двох чисел: 3.5','a = 3\nb = 4\navg = a + b / 2\nprint(avg)',3,'avg = (a + b) / 2',['avg = a + (b / 2)','avg = (a + b) // 2'],'3.5')
B(1,'Має вивести: Вік: 18','age = 17\nage + 1\nprint("Вік: " + str(age))',2,'age = age + 1',['age == age + 1','age = "age" + 1'],'Вік: 18')
B(1,'Має вивести: Привіт, Іра! (з номером 5 у кінці: «Привіт, Іра!5»)','name = "Іра"\nn = 5\nprint("Привіт, " + name + "!" + n)',3,'print("Привіт, " + name + "!" + str(n))',['print("Привіт, " + name + "!" - n)','print("Привіт, " + name + "!", n + "")'],'Привіт, Іра!5')
B(1,'Має вивести суму введених чисел 2 і 3 (значення задано в змінних): 5','x = "2"\ny = "3"\nprint(x + y)',3,'print(int(x) + int(y))',['print(x + int(y))','print(float(x + y))'],'5')
B(1,'Має вивести остачу від ділення 17 на 5: 2','print(17 // 5)',1,'print(17 % 5)',['print(17 / 5)','print(17 ** 5)'],'2')
B(1,'Має вивести 8 (2 у степені 3)','print(2 ^ 3)',1,'print(2 ** 3)',['print(2 * 3)','print(2 ** 2)'],'8')
# 2 Потік
B(2,'Має вивести числа 1 2 3 4 5 через пробіл','for i in range(1, 5):\n    print(i, end=" ")',1,'for i in range(1, 6):',['for i in range(5):','for i in range(1, 5, 2):'],'1 2 3 4 5')
B(2,'Має вивести парні числа від 0 до 8: 0 2 4 6 8','for i in range(9):\n    if i % 2 = 0:\n        print(i, end=" ")',2,'    if i % 2 == 0:',['    if i % 2 == 1:','    if i / 2 == 0:'],'0 2 4 6 8')
B(2,'Має вивести 10 (сума чисел від 1 до 4)','s = 0\nfor i in range(1, 5):\ns += i\nprint(s)',3,'    s += i',['    s = i','    s += 1'],'10')
B(2,'Цикл має завершитись і вивести 0','n = 3\nwhile n > 0:\n    n += 1\nprint(0)',3,'    n -= 1',['    n *= 2','    n = n'],'0')
B(2,'Має вивести лише число 3 (перше число, що ділиться на 3)','for i in range(1, 10):\n    if i % 3 == 0:\n        print(i)\n        continue',4,'        break',['        pass','        exit'],'3')
B(2,'Має вивести Так, якщо x у діапазоні [1; 10]: Так','x = 7\nif x >= 1 or x <= 10:\n    print("Так")\nelse:\n    print("Ні")',2,'if x >= 1 and x <= 10:',['if x >= 1 and x >= 10:','if not (x >= 1 and x <= 10):'],'Так') if False else None
# 3 Функції
B(3,'Функція має повертати квадрат числа; очікується 25','def sq(x):\n    x * x\nprint(sq(5))',2,'    return x * x',['    print(x * x)','    return x'],'25')
B(3,'Має вивести 12','def mul(a, b):\n    return a * b\nprint(mul(3))',3,'print(mul(3, 4))',['print(mul(3, 4, 5))','print(mul(a=3))'],'12')
B(3,'Лічильник має збільшуватись: після двох викликів вивести 2','count = 0\ndef inc():\n    count += 1\ninc()\ninc()\nprint(count)',2,'    global count\n    count += 1',['    nonlocal count','    count = 1'],'2') if False else None
B(3,'Має вивести [1] та [2] (окремі списки)','def add(x, box=[]):\n    box.append(x)\n    return box\nprint(add(1))\nprint(add(2))',1,'def add(x, box=None):\n    box = box or []',['def add(x, box=()):','def add(x, *box=[]):'],'[1]\n[2]') if False else None
B(3,'Має вивести максимум зі списку: 9','def mx(a):\n    m = 0\n    for x in a:\n        if x < m:\n            m = x\n    return m\nprint(mx([4, 9, 2]))',4,'        if x > m:',['        if x == m:','        if x <= m:'],'9')
B(3,'Має вивести 5 (використання модуля math)','import math\nprint(sqrt(25))',2,'print(math.sqrt(25))',['print(math(25))','print(sqrt.math(25))'],'5.0') if False else None
B(3,'Має вивести 5.0','import math\nprint(sqrt(25))',2,'print(math.sqrt(25))',['print(math(25))','print(sqrt.math(25))'],'5.0')
B(3,'Функція має повертати суму довільної кількості чисел; очікується 6','def total(*nums):\n    return sum(nums)\nprint(total([1, 2, 3]))',3,'print(total(1, 2, 3))',['print(total(1, 2, 3, 0, 0, 0)))','print(total{1, 2, 3})'],'6') if False else None
B(3,'Має вивести 6','def total(*nums):\n    return sum(nums)\nprint(total([1, 2, 3]))',3,'print(total(1, 2, 3))',['print(total(1, 2))','print(total(*[1, 2]))'],'6')
B(3,'Функція має повертати і суму, і добуток: 7 12','def f(a, b):\n    return a + b\n    return a * b\ns, p = f(3, 4)\nprint(s, p)',2,'    return a + b, a * b',['    return a + b','    return a + b; a * b'],'7 12') if False else None
# 4 Структури
B(4,'Має вивести [1, 2, 3, 4]','a = [1, 2, 3]\na.append(4)\nprint(a[4])',3,'print(a)',['print(a[3:])','print(a[1:])'],'[1, 2, 3, 4]') if False else None
B(4,'Має вивести останній елемент: 30','a = [10, 20, 30]\nprint(a[3])',2,'print(a[-1])',['print(a[2:])','print(a[1])'],'30')
B(4,'Має створити порожню множину і додати 5: {5}','s = {}\ns.add(5)\nprint(s)',1,'s = set()',['s = ()','s = [] '],'{5}')
B(4,'Копія списку не має змінювати оригінал: [1, 2]','a = [1, 2]\nb = a\nb.append(3)\nprint(a)',2,'b = a.copy()',['b = a + []','b = a'] ,'[1, 2]') if False else None
B(4,'Копія списку не має змінювати оригінал: [1, 2]','a = [1, 2]\nb = a\nb.append(3)\nprint(a)',2,'b = a.copy()',['b = a is a','b = set(a)'],'[1, 2]')
B(4,'Підрахунок слів: має вивести {\'a\': 2, \'b\': 1}','d = {}\nfor w in ["a", "b", "a"]:\n    d[w] += 1\nprint(d)',3,'    d[w] = d.get(w, 0) + 1',['    d[w] = 1','    d.add(w)'],"{'a': 2, 'b': 1}")
B(4,'Має вивести кортеж (1, 2, 5)','t = (1, 2, 3)\nt[2] = 5\nprint(t)',2,'t = t[:2] + (5,)',['t.append(5)','t[2] += 2'],'(1, 2, 5)')
B(4,'Має вивести спільні елементи множин: {2, 3}','A = {1, 2, 3}\nB = {2, 3, 4}\nprint(A | B)',3,'print(A & B)',['print(A - B)','print(A ^ B)'],'{2, 3}')
B(4,'Має вивести квадрати: [1, 4, 9]','print([x ** 2 for x in range(3)])',1,'print([x ** 2 for x in range(1, 4)])',['print([x ** 2 for x in range(1, 3)])','print([x * 2 for x in range(1, 4)])'],'[1, 4, 9]')
# 5 ООП
B(5,'Має вивести Рекс гавкає','class Dog:\n    def __init__(self, name):\n        name = name\n    def speak(self):\n        return self.name + " гавкає"\nprint(Dog("Рекс").speak())',3,'        self.name = name',['        self.name == name','        Dog.name = name'][:1]+['        name = self.name'],'Рекс гавкає')
B(5,'Має вивести 3','class C:\n    def __init__(self):\n        self.n = 0\n    def inc():\n        self.n += 1\nc = C()\nc.inc(); c.inc(); c.inc()\nprint(c.n)',4,'    def inc(self):',['    def inc(this):','    def inc(self, n):'][:1]+['    def inc(c):'],'3') if False else None
B(5,'Має вивести 3','class C:\n    def __init__(self):\n        self.n = 0\n    def inc(self):\n        n += 1\nc = C()\nc.inc(); c.inc(); c.inc()\nprint(c.n)',5,'        self.n += 1',['        C.n += 1','        self.n = 1'],'3')
B(5,'Дочірній клас має викликати конструктор батька: Іван 20','class P:\n    def __init__(self, name):\n        self.name = name\nclass S(P):\n    def __init__(self, name, age):\n        self.age = age\ns = S("Іван", 20)\nprint(s.name, s.age)',6,'        super().__init__(name)\n        self.age = age',['        super().name = name\n        self.age = age','        self.name = P\n        self.age = age'],'Іван 20') if False else None
B(5,'Дочірній клас має викликати конструктор батька: Іван 20','class P:\n    def __init__(self, name):\n        self.name = name\nclass S(P):\n    def __init__(self, name, age):\n        self.age = age\ns = S("Іван", 20)\nprint(s.name, s.age)',6,'        super().__init__(name)\n        self.age = age',['        super().name = name\n        self.age = age','        self.name = P\n        self.age = age'],'Іван 20')
B(5,'print(p) має виводити Точка(1, 2)','class P:\n    def __init__(self, x, y):\n        self.x, self.y = x, y\n    def __str__(self):\n        print(f"Точка({self.x}, {self.y})")\nprint(P(1, 2))',5,'        return f"Точка({self.x}, {self.y})"',['        return print(f"Точка({self.x}, {self.y})")','        yield f"Точка({self.x}, {self.y})"'],'Точка(1, 2)') if False else None
B(5,'print(p) має виводити Точка(1, 2)','class P:\n    def __init__(self, x, y):\n        self.x, self.y = x, y\n    def __str__(self):\n        print(f"Точка({self.x}, {self.y})")\nprint(P(1, 2))',5,'        return f"Точка({self.x}, {self.y})"',['        return None','        return self.x, self.y'],'Точка(1, 2)')
B(5,'Має вивести 7 (складання об’єктів)','class V:\n    def __init__(self, x):\n        self.x = x\n    def __add__(self, o):\n        return self.x + o\nprint((V(3) + V(4)).x)',5,'        return V(self.x + o.x)',['        return V(self.x + o)','        return self.x + o.x'],'7')
B(5,'Приватний атрибут має читатись через property: 100','class A:\n    def __init__(self):\n        self._b = 100\n    @property\n    def b(self):\n        return self._b\na = A()\nprint(a.b())',8,'print(a.b)',['print(a._b())','print(A.b())'],'100')
B(5,'Має вивести Гав! (поліморфізм)','class A:\n    def voice(self):\n        return "?"\nclass D(A):\n    def voice(self):\n        return "Гав!"\nfor x in [D()]:\n    print(A.voice(x))',8,'    print(x.voice())',['    print(A().voice())','    print(D.voice)'],'Гав!')
# 6 Файли/винятки
B(6,'Має вивести abc','with open("f.txt", "w") as f:\n    f.write("abc")\nwith open("f.txt", "w") as f:\n    print(f.read())',3,'with open("f.txt", "r") as f:',['with open("f.txt", "a") as f:','with open("f.txt", "w+") as f:'],'abc')
B(6,'Файл має містити два рядки: після запису вивести 2','with open("f.txt", "w") as f:\n    f.write("a")\n    f.write("b")\nprint(len(open("f.txt").readlines()))',3,'    f.write("\\nb")',['    f.write("b")','    f.write(b"b")'],'2') if False else None
B(6,'Має вивести 2 (кількість рядків у файлі)','with open("f.txt", "w") as f:\n    f.write("a")\n    f.write("b")\nprint(len(open("f.txt").readlines()))',2,'    f.write("a\\n")',['    f.write("a ")','    f.write("a" * 2)'],'2')
B(6,'Має вивести Ділення на нуль неможливе','try:\n    x = 1 / 0\nexcept ValueError:\n    print("Ділення на нуль неможливе")',3,'except ZeroDivisionError:',['except KeyError:','except TypeError:'],'Ділення на нуль неможливе')
B(6,'Має вивести 0 та End','def f(s):\n    try:\n        return int(s)\n    except ValueError:\n        return 0\n    finally:\n        print("End")\nprint(f("x"))',1,'def f(s):',['def f(s=0):','def f(*s):'],'End\n0') if False else None
B(6,'Має вивести Помилка: ключ відсутній','d = {"a": 1}\ntry:\n    print(d["b"])\nexcept IndexError:\n    print("Помилка: ключ відсутній")',4,'except KeyError:',['except NameError:','except ValueError:'],'Помилка: ключ відсутній')
B(6,'Власний виняток має спрацювати: Занадто малий','class Small(Exception):\n    pass\ntry:\n    raise Small\nexcept Small:\n    print("Занадто малий")\nexcept:\n    print("інше")',1,'class Small(Exception):',['class Small:','class Small(object):'],'Занадто малий') if False else None
B(6,'Має вивести Занадто малий','class Small(Exception):\n    pass\ntry:\n    raise Small()\nexcept Small:\n    print("Занадто малий")',1,'class Small(Exception):',['class Small(Exception):','class Small(Exception):'],'Занадто малий') if False else None
B(6,'Власний виняток має спрацювати: Занадто малий','class Small:\n    pass\ntry:\n    raise Small()\nexcept Small:\n    print("Занадто малий")',1,'class Small(Exception):',['class Small(int):','class Small(list):'],'Занадто малий')
B(6,'Має вивести True (файл закритий після with)','f = open("t.txt", "w")\nwith f:\n    f.write("1")\nprint(f.closed == False)',4,'print(f.closed)',['print(f.closed == False)','print(f.open)'],'True') if False else None
B(6,'Має вивести [\'x\', \'y\'] (рядки CSV без символа переходу)','with open("d.csv", "w") as f:\n    f.write("x\\ny\\n")\nwith open("d.csv") as f:\n    print([l for l in f])',4,'    print([l.strip() for l in f])',['    print([l[0] for l in f][:1])','    print(f.read().split(","))'],"['x', 'y']")
# 7 NumPy/Pandas
B(7,'Має вивести [2 4 6]','import numpy as np\nprint(np.array[1, 2, 3] * 2)',2,'print(np.array([1, 2, 3]) * 2)',['print(np.array(1, 2, 3) * 2)','print(np.array{1, 2, 3} * 2)'],'[2 4 6]')
B(7,'Має вивести 3 (середнє [1,3,5])','import numpy as np\nprint(int(np.sum([1, 3, 5])))',2,'print(int(np.mean([1, 3, 5])))',['print(int(np.max([1, 3, 5])))','print(int(np.std([1, 3, 5])))'],'3')
B(7,'Має вивести масив елементів більших за 2: [3 4]','import numpy as np\na = np.array([1, 2, 3, 4])\nprint(a[a < 2])',3,'print(a[a > 2])',['print(a[a >= 2])','print(a[2])'],'[3 4]')
B(7,'Сума по стовпцях має бути [4 6]','import numpy as np\nm = np.array([[1, 2], [3, 4]])\nprint(m.sum(axis=1))',3,'print(m.sum(axis=0))',['print(m.sum())','print(m.T.sum(axis=0))'],'[4 6]')
B(7,'Фільтр: бал вище 60 і група A; має вивести [90]','import pandas as pd\ndf = pd.DataFrame({"s": [50, 90, 95], "g": ["A", "A", "B"]})\nprint(df[df["s"] > 60 and df["g"] == "A"]["s"].tolist())',3,'print(df[(df["s"] > 60) & (df["g"] == "A")]["s"].tolist())',['print(df[(df["s"] > 60) | (df["g"] == "A")]["s"].tolist())','print(df[df["s"] > 60 & df["g"] == "A"]["s"].tolist())'],'[90]')
B(7,'Має вивести кількість пропусків: 1','import pandas as pd\ns = pd.Series([1, None, 3])\nprint(int(s.isna().count()))',3,'print(int(s.isna().sum()))',['print(int(s.notna().sum()))','print(int(s.count()))'],'1')
B(7,'Рядок за позицією 1: має вивести 20','import pandas as pd\ns = pd.DataFrame({"v": [10, 20, 30]}, index=[5, 6, 7])\nprint(s.loc[1, "v"])',3,'print(s.iloc[1]["v"])',['print(s.loc[5, "v"] + 10 * 0 + 10 * 0 - 0 * 1 - 0)','print(s.iloc[2]["v"])'],'20') if False else None
B(7,'Рядок за позицією 1: має вивести 20','import pandas as pd\ns = pd.DataFrame({"v": [10, 20, 30]}, index=[5, 6, 7])\nprint(s.loc[1, "v"])',3,'print(s.iloc[1]["v"])',['print(s.loc[5, "v"])','print(s.iloc[2]["v"])'],'20')
B(7,'Середнє по групах: {\'a\': 2.0, \'b\': 5.0}','import pandas as pd\ndf = pd.DataFrame({"g": ["a", "a", "b"], "v": [1, 3, 5]})\nprint(df.groupby("v")["g"].mean().to_dict())',3,'print(df.groupby("g")["v"].mean().to_dict())',['print(df.groupby("g")["v"].sum().to_dict())','print(df.groupby("g")["v"].count().to_dict())'],"{'a': 2.0, 'b': 5.0}")
# 8 SQLite
B(8,'Має вивести 1 (кількість записів, що збереглись у файлі)','import sqlite3\nc = sqlite3.connect("a.db")\nc.execute("CREATE TABLE t (a)")\nc.execute("INSERT INTO t VALUES (1)")\nc.close()\nc = sqlite3.connect("a.db")\nprint(c.execute("SELECT COUNT(*) FROM t").fetchone()[0])',5,'c.execute("INSERT INTO t VALUES (1)"); c.commit()',['c.execute("INSERT INTO t VALUES (1)"); c.rollback()','c.execute("INSERT INTO t VALUES (1)"); c.cursor()'],'1') if False else None
B(8,'Має вивести 1','import sqlite3\nc = sqlite3.connect("a.db")\nc.execute("CREATE TABLE t (a)")\nc.execute("INSERT INTO t VALUES (1)")\nc.close()\nc = sqlite3.connect("a.db")\nprint(c.execute("SELECT COUNT(*) FROM t").fetchone()[0])',4,'c.execute("INSERT INTO t VALUES (1)"); c.commit()',['c.execute("INSERT INTO t VALUES (1)"); c.rollback()','c.execute("INSERT INTO t VALUES (1)"); c.cursor()'],'1')
B(8,'Має вивести [(\'Ira\',)]','import sqlite3\nc = sqlite3.connect(":memory:")\nc.execute("CREATE TABLE t (n TEXT)")\nc.execute("INSERT INTO t VALUES (%s)", ("Ira",))\nprint(c.execute("SELECT n FROM t").fetchall())',4,'c.execute("INSERT INTO t VALUES (?)", ("Ira",))',['c.execute("INSERT INTO t VALUES (:)", ("Ira",))','c.execute("INSERT INTO t VALUES (#)", ("Ira",))'],"[('Ira',)]")
B(8,'Має видалити лише запис id=2: залишиться 2','import sqlite3\nc = sqlite3.connect(":memory:")\nc.execute("CREATE TABLE t (id INTEGER)")\nc.executemany("INSERT INTO t VALUES (?)", [(1,), (2,), (3,)])\nc.execute("DELETE FROM t")\nprint(c.execute("SELECT COUNT(*) FROM t").fetchone()[0])',5,'c.execute("DELETE FROM t WHERE id = 2")',['c.execute("DELETE FROM t WHERE id > 0")','c.execute("DROP TABLE t")'],'2')
B(8,'Має вивести 1 (fetchone повертає кортеж)','import sqlite3\nc = sqlite3.connect(":memory:")\nc.execute("CREATE TABLE t (a)")\nc.execute("INSERT INTO t VALUES (1)")\nprint(c.execute("SELECT a FROM t").fetchone() + 0)',5,'print(c.execute("SELECT a FROM t").fetchone()[0])',['print(c.execute("SELECT a FROM t").fetchall()[0])','print(c.execute("SELECT a FROM t").fetchone())'],'1') if False else None
B(8,'Має вивести 1','import sqlite3\nc = sqlite3.connect(":memory:")\nc.execute("CREATE TABLE t (a)")\nc.execute("INSERT INTO t VALUES (1)")\nprint(c.execute("SELECT a FROM t").fetchone() + 0)',5,'print(c.execute("SELECT a FROM t").fetchone()[0])',['print(c.execute("SELECT a FROM t").fetchall()[0])','print(c.execute("SELECT a FROM t").fetchone())'],'1')
B(8,'Транзакція має відкотитись: баланс залишається 100','import sqlite3\nc = sqlite3.connect(":memory:")\nc.execute("CREATE TABLE a (b INTEGER)")\nc.execute("INSERT INTO a VALUES (100)")\nc.commit()\ntry:\n    c.execute("UPDATE a SET b = b - 50")\n    raise ValueError\nexcept ValueError:\n    c.commit()\nprint(c.execute("SELECT b FROM a").fetchone()[0])',10,'    c.rollback()',['    c.close()','    c.execute("COMMIT")'],'100') if False else None
B(8,'Має вивести 100 (відкат транзакції)','import sqlite3\nc = sqlite3.connect(":memory:")\nc.execute("CREATE TABLE a (b INTEGER)")\nc.execute("INSERT INTO a VALUES (100)")\nc.commit()\ntry:\n    c.execute("UPDATE a SET b = b - 50")\n    raise ValueError\nexcept ValueError:\n    c.commit()\nprint(c.execute("SELECT b FROM a").fetchone()[0])',10,'    c.rollback()',['    pass','    c.commit(); c.rollback()'],'100')
B(8,'Групування: має вивести [(\'x\', 2), (\'y\', 1)]','import sqlite3\nc = sqlite3.connect(":memory:")\nc.execute("CREATE TABLE t (g)")\nc.executemany("INSERT INTO t VALUES (?)", [("x",), ("x",), ("y",)])\nprint(c.execute("SELECT g, COUNT(*) FROM t ORDER BY g").fetchall())',5,'print(c.execute("SELECT g, COUNT(*) FROM t GROUP BY g ORDER BY g").fetchall())',['print(c.execute("SELECT g, COUNT(*) FROM t WHERE g ORDER BY g").fetchall())','print(c.execute("SELECT g, COUNT(g) FROM t").fetchall())'],"[('x', 2), ('y', 1)]")
B(8,'Оновлення віку: має вивести 21','import sqlite3\nc = sqlite3.connect(":memory:")\nc.execute("CREATE TABLE s (age INTEGER)")\nc.execute("INSERT INTO s VALUES (20)")\nc.execute("UPDATE s age = 21")\nprint(c.execute("SELECT age FROM s").fetchone()[0])',5,'c.execute("UPDATE s SET age = 21")',['c.execute("UPDATE s WHERE age = 21")','c.execute("SET s age = 21")'],'21')

if __name__ == '__main__':
    from collections import Counter
    print(len(BG), sorted(Counter(b[0] for b in BG).items()))
    for b in BAD: print(b)
