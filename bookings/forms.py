from django import forms


CITY_CHOICES = [
    ("Ahmedabad", "Ahmedabad"),
    ("Mumbai", "Mumbai"),
    ("Bangalore", "Bangalore"),
    ("Delhi", "Delhi"),
    ("Pune", "Pune"),
    ("Hyderabad", "Hyderabad"),
]


class BookingForm(forms.Form):
    full_name = forms.CharField(max_length=100)
    email = forms.EmailField()
    phone = forms.CharField(max_length=15)
    city = forms.ChoiceField(choices=CITY_CHOICES)
    notes = forms.CharField(required=False, widget=forms.Textarea)
    ticket_quantity = forms.IntegerField(min_value=1, max_value=10)
