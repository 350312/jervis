#include <iostream>
using namespace std;

class Sourav {
public:
    int age;
    string name;
    string motherName;
    string dept;

    // Default constructor
    Sourav() {
        cout << "Constructor was called" << endl;
    }

    // Parameterized constructor
    Sourav(int age) {
        this->age = age;
    }

    void showdetails() {
        cout << "Name          : " << name << endl;
        cout << "Mother's Name : " << motherName << endl;
        cout << "Dept          : " << dept << endl;
        cout << "Age           : " << age << endl;
    }
};

int main() {
    Sourav s1(21);

    cin >> s1.name;
    cin >> s1.motherName;
    cin >> s1.dept;
    cin >> s1.age;

    s1.showdetails();

    return 0;
}