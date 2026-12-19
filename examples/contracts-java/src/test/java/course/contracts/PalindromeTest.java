package course.contracts;

import net.jqwik.api.Data;
import net.jqwik.api.Example;
import net.jqwik.api.ForAll;
import net.jqwik.api.FromData;
import net.jqwik.api.Property;
import net.jqwik.api.Table;
import net.jqwik.api.Tuple;
import net.jqwik.api.constraints.CharRange;
import net.jqwik.api.constraints.StringLength;

/** Tests a stateless recognizer for non-null lowercase ASCII strings. */
class PalindromeTest {
  /** Compares mirrored characters; empty and single-letter strings pass. */
  private static boolean isPalindrome(String input) {
    for (int left = 0, right = input.length() - 1; left < right; left++, right--) {
      if (input.charAt(left) != input.charAt(right)) {
        return false;
      }
    }
    return true;
  }

  /** Returns the reversal used to express the specification for ASCII inputs. */
  private static String reverse(String input) {
    return new StringBuilder(input).reverse().toString();
  }

  /** Checks the zero-length boundary, where no character pairs need to match. */
  @Example
  boolean emptyStringIsAPalindrome() {
    return isPalindrome("");
  }

  /** Checks that a single letter needs no matching partner. */
  @Example
  boolean singleLetterIsAPalindrome() {
    return isPalindrome("a");
  }

  /** Checks that an odd-length palindrome can have an unmatched center. */
  @Example
  boolean radarIsAPalindrome() {
    return isPalindrome("radar");
  }

  /** Supplies an even-length palindrome and a non-palindrome. */
  @Data
  Iterable<Tuple.Tuple2<String, Boolean>> palindromeCases() {
    return Table.of(
        Tuple.of("abba", true),
        Tuple.of("lidar", false));
  }

  /** Compares each fixed input with its handpicked classification. */
  @Property
  @FromData("palindromeCases")
  boolean agreesWithTable(@ForAll String input, @ForAll boolean expected) {
    return isPalindrome(input) == expected;
  }

  /** Checks both acceptance and rejection against the reversal definition. */
  @Property
  boolean agreesWithDefinition(
      @ForAll @CharRange(from = 'a', to = 'c') @StringLength(max = 20) String input) {
    // Use reversal here so the oracle does not repeat the mirrored-index logic.
    return isPalindrome(input) == input.equals(reverse(input));
  }

  /** Checks guaranteed palindromes of both even and odd lengths. */
  @Property
  boolean acceptsConstructedPalindromes(
      @ForAll @CharRange(from = 'a', to = 'c') @StringLength(max = 20) String half) {
    var mirrored = reverse(half);
    return isPalindrome(half + mirrored) && isPalindrome(half + "b" + mirrored);
  }

  /** Checks that reversing an input does not change its classification. */
  @Property
  boolean classificationSurvivesReversal(
      @ForAll @CharRange(from = 'a', to = 'c') @StringLength(max = 20) String input) {
    return isPalindrome(input) == isPalindrome(reverse(input));
  }
}
