import unittest
from beam import udl

class BeamTests(unittest.TestCase):
    def test_udl(self):
        self.assertEqual(udl(5, 20), {"reaction_a":50,"reaction_b":50,"max_moment":62.5})
    def test_invalid(self):
        with self.assertRaises(ValueError):
            udl(0, 20)
    def test_zero_load(self):
        self.assertEqual(udl(5, 0)["max_moment"], 0)

if __name__ == "__main__":
    unittest.main()
