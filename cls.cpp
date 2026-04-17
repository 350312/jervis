#include <iostream>
using namespace std;

class Student {
public:
    string name;
    int age;
    long long id;
    string dept;
    string height;
    int tuition;

    // Default constructor
    Student() {
        cout << "Constructor was called" << endl;
    }

    // Parameterized constructor
    Student(int n) {
        tuition = n;   // fixed assignment
    }

    void showDetails() {
        cout << "Name   : " << name << endl;
        cout << "ID     : " << id << endl;
        cout << "Dept   : " << dept << endl;
        cout << "Height : " << height << endl;
        cout << "Tuition: " << tuition << endl;
    }
};

int main() {
    Student s1(21);

    cin >> s1.name;
    cin >> s1.id;
    cin >> s1.dept;
    cin >> s1.height;

    s1.showDetails();

    return 0;
}