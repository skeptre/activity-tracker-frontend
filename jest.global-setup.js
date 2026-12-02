// Run every test in a time zone that is ahead of UTC, so a bug that confuses
// "today here" with "today in UTC" shows up wherever the tests are run.
module.exports = async () => {
  process.env.TZ = 'Europe/Paris';
};
