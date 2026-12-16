// Install complete game versions. An interrupted release must never replace
// a working copy. Isolate caches by path for shared static-hosting origins.
const CACHE_VERSION = 'v152';
const CACHE_TAG = 'v=152';
const scope = new URL(self.registration.scope);
const prefix = 'chalk-glory:'+scope.pathname+':';
const CACHE_NAME = prefix+CACHE_VERSION;

// Publishing adds hashes of the final files. A raw checkout also runs
// directly and checks versioned imports without requiring a build.
const coreHashes={"assets/analysis.css":"3ae61ba66ee8914217b5924339d8acad1cdf5459d42a25b53a5adfe64533fe8e","assets/apple-touch-icon.png":"11cb023d7e3989ad3aa86b3322047af12fed2cbabc1ab687942dc96362c695c6","assets/broadcast.css":"60ba5af7bb31fee965454e5fbad06cdabb420c3633237deee88dad2ee149b3f6","assets/cabinet.css":"bb871f3c385a17a942902a58e0c81466ccb32170511e31b957ec2730f10353c3","assets/calendar.css":"b094c7f16723e92e4f4288079d05008425c038e9e0fd6e1a7c28d47e7da99b11","assets/case.css":"3617a92c8716eeb7b70f2f13ea4ee5e12bc05972db954c6436c42414b3c155c7","assets/cast/bev_hype.webp":"d068afc2ec6009257ad196dac24efe01503c76cf1c8258d4055d59f9c9445289","assets/cast/bev_neutral.webp":"fb6cbc3eb7306f7f82e69a7cc9d13ef072e25db6dbfcfacd14db8e6550616d9f","assets/cast/bev_proud.webp":"91ce1ec12dff7b7280d76a1617d41630cf9f526e99280bc1dd6ec0cd2a1d27e3","assets/cast/bev_tease.webp":"b6f7956297a4724b9bdfae5de827cb72857e19cc0f74c16d96fbf1e9672596ae","assets/cast/kev_hype.webp":"088771932b9dd2622702839f71d35e63d9292b3bcc17e4c741c044ea885c8c21","assets/cast/kev_neutral.webp":"576e8f7879f6ab7ade48ab583382c1e0697575dfe664218d13c6d4fc754671ba","assets/cast/kev_proud.webp":"ed80e03dbb78b1ecc8c666a86d93175df86cc076558ef927450df22b3611326d","assets/cast/kev_tease.webp":"f3b96c95fa4c03debefc85bfbd78c2ae5174265b4dc067b35f082e3014323507","assets/cast/trev_hype.webp":"f605f9075637e92bb3823f27e2b2d9d19083030af9ac99e6347185e379184900","assets/cast/trev_neutral.webp":"41342e331f8482b9a0f27154c19339ec729e78304ddffe4dc80109693935942b","assets/cast/trev_proud.webp":"4f4c280523b6953f92bf8635798cbd25823bd881eab92279f2fbef91701b3919","assets/cast/trev_tease.webp":"415ff9db7a2322cd7b9ed0561b436666f46ace35bb35f4e0ecfcfcb909ba5195","assets/chalk-duel.css":"0b6a8b51c4eae2ce570b7f834432e28c41822bc0be434b5b1001f3efd968ab3b","assets/checks.css":"6e9a066f5b780cb85699742eb77dbbe562e271c0706b905da2b4274f45a53501","assets/club.css":"ff6e1d18f95333add78f1b826b755d7bab1037e9b6247be519a516a31f35999d","assets/commentary.css":"e54bfd8962d42e695066b6f13417d8592250cff5536303d7b2eee19ac246bf12","assets/exhibition/ada.webp":"f83730271d0f26ef2a292df3762c713c85b3eb8d8b29e8c744142994c91f99b1","assets/exhibition/alf.webp":"501456a9c41ea4a96eb643335ad664e5a5f1e1433b0d576fa64585b1a3e18153","assets/exhibition/basil.webp":"6fe67276f9bc28bbdb1aba12d7125e5abe6a62c9dd3c7bb0345884e19c8cd722","assets/exhibition/brock.webp":"c1a85343f83fa7b4dd1c73a5fda076010f802bc2977c24f8d843c5785390c81b","assets/exhibition/chip.webp":"8b1c5be14de33c2553f7491b0204d95f0d4fa0c49fe5faae109272a07477605d","assets/exhibition/dino.webp":"0306ea004fcd2ce2c81fd4d12a30e8f7ca2c21b1040d580704098081391e43c2","assets/exhibition/dot.webp":"6e6d5465d126cd81f2e6813a507188de8ad13e9f90a0b4b662ecba6d4305c96b","assets/exhibition/eli.webp":"bd61dd59e43f5675b7da1331c4857a32ebcb488bf3dc2534408461897d43d194","assets/exhibition/ezra.webp":"299db7f783e6b81a32c05f41cca142d65dc6057ba81d78e5cc58c7402822c831","assets/exhibition/flash.webp":"720d8c6367ef3c5de657a1e5882dca98dc42645ce073c9f09f3db9661402bffc","assets/exhibition/flo.webp":"d7c347387c260ebc25107a574061cc805712b815836be4ac9283896a721b2ae0","assets/exhibition/frank.webp":"a48091bc67694e93a03e22f27c277ae037fc942d76e9396a7413de4bbae0ccc1","assets/exhibition/gauge.webp":"729bca17f78feb7a0122284b42ed5917cdfb8638a8c7774243e3e51a861210bd","assets/exhibition/gus.webp":"359a1efb4478afcdc119d5b2523757b5be3ffe8cdc1e986445f7df06d4426ccb","assets/exhibition/ice.webp":"d56be82461c65f601d74cba7c62d57171e666b3e3be4654244fa7310e6887bd6","assets/exhibition/ida.webp":"6dabfa58f328ceea06f3f8bfec1ab39e9bdd203ede252b6c94d62e780bb65877","assets/exhibition/ivy.webp":"66d1e82377e2f177ddb88f6580e1d039425ae663eb46c87d3c0d6b366401816e","assets/exhibition/joy.webp":"08e2c08123bfaa0a7b5320c616df12d0f68794a0bd10b13bc844a162d13d6d59","assets/exhibition/kit.webp":"2230240bc69dc4a01d211dd692f272ccd5b0e12e8a1372845f899e8892f9b023","assets/exhibition/len.webp":"05a2c3314de4998ddb4080fe7b61b668e3f0704e49379120cb8090f7191990cc","assets/exhibition/lex.webp":"ae607175f174ee06aeb26a289e536fcbf0ebb920029e8f3debf96c4b195ef850","assets/exhibition/marge.webp":"f915c67f1fb0a87b3defa9fc80989b2e7197a408fc475983ea60246ccf7be9b6","assets/exhibition/mo.webp":"2236c6f17feb0ca1803570466894726564d4c741ff0a6f027b776e3cf38c21c5","assets/exhibition/nell.webp":"982fc4dbe161fed229e4fd2200db8a958e014eb126ace62920d5b5228e278205","assets/exhibition/nora.webp":"5d19a870a48eec0aab7023e1f5c19af8c1d5bf849632240ec8e8210d7d170a12","assets/exhibition/pat.webp":"f1c9650cc65e0f577443f0caf1f46e8d13affeb9762ce55f1aae9d83dd677f44","assets/exhibition/pearl.webp":"9c3777af8f98a115cc0b5996107256a00ed173a2b7ca7f113319cb5596a92c3f","assets/exhibition/pip.webp":"682cc0c3fd83aaca32a3947a74a78addf0354205dbeb776d4382425f1ccfdbd0","assets/exhibition/raf.webp":"d7e1ab59428dd00341c22054baf72103a37b5c5a5ecce535b807b0e511609607","assets/exhibition/reg.webp":"f55299f6d49f0215f51fc987c80fcc084cad818489c0831ba3cf846bb757648b","assets/exhibition/remy.webp":"7b59fc6db68f88eb86abdd6a42c53a9be5a5cd54f6a2a4ce6d1873712c2c3808","assets/exhibition/rhea.webp":"109632f4d68f8c9d519b909033abf94574701ad060a4ea705bf762b91963e443","assets/exhibition/riff.webp":"39ef4ab0f36901f9eaeabbdbffdee54000a42f4667dbc53a8ae7c2a158c122c2","assets/exhibition/rory.webp":"af49561e89230d6291b0afba05220d70f3eb1add4e4a56fb79920dd61b5ab947","assets/exhibition/sal.webp":"57e7f2d4f1114019675c05dad5dca41916f54683326aaa9d3fbcf94f34f6a6a9","assets/exhibition/sid.webp":"368ab6806e5dc9ded7e0e89550edb113bba013de8cd2c1ca68a9778a9fc801d9","assets/exhibition/silk.webp":"eab647766d327abf2f4f474b155589304905d90bb30313981bfdf8383be08d7c","assets/exhibition/stan.webp":"d2a00ae0ec951a68a0d1b14fdef5bc87b80edc79b4fa71e59d2472dcf7af6eb5","assets/exhibition/tess.webp":"2ec6d14ecce0067e7c761ab1df2529f8d28bc431067b7ad5441baf8ac460096f","assets/exhibition/vera.webp":"ad5e0486ef6377ff0690a35b4e15a30d60712dd9b08a1b52732544eb6bb262aa","assets/exhibition/vito.webp":"a48a89c6cbf901304ba3a6e216b43c35bdc8bf58df2811de6649283f958544ea","assets/exhibition/zap.webp":"1836b077c2574868116d295353d5f86ad8017f94898873b4ad23ec81eba22d1a","assets/favicon.svg":"e26715a989a50206b8c28c0581577c686ebc8355cf0f09d86701a124dcba4798","assets/finish.css":"2115ba222d5f0df04bbd2b13107d1018feed6e22d07af0a179506fd4c1ca1222","assets/first-visit.css":"8a5b73577c8df5564f76afb4784b7f248deb7cf100c1bf5efd933a7461f0f09c","assets/foyer.css":"78eaec30151896ee068dcbf393909d26739d16ad74088980b6ab43ef49a9ea59","assets/gear.css":"054f645d31111bb2477da1379793073b06cfa286443117fe61fbc1c08b443ec6","assets/home-board.css":"d0f85890bd13df9f67bb69496c68f7e03912e9ad7790d397b8f770a4b6c94bd5","assets/home-spot.css":"d72d14a036752714c0dbd89252267632491fd165b7327e8c78a1a6e2db15bb8e","assets/icon-192.png":"96a6f19c7c75d4eff08854aa49740e251ad110b52111ee9d1b3631eda122d043","assets/icon-512.png":"0a1f555788278afee5da29964116f9c3b8b749d11ddf1c7bdc3dfe4d7203f68c","assets/lie.css":"a300d8b57f0a07e7793ff81347b569dd3fea35ada5fa6acc782e7c65374549a1","assets/locker.css":"98d2740908ea689c0a9796e8008d97af3be655bd0a52026be871482680e47b8a","assets/match.css":"d440aa76ec5cea6e5db507c3dcfeb75cc990afb0e32a5840bd244f75412b1f55","assets/matchroom.css":"efe0da751e67293179884cc8f2a0682c7b28046bac2174f65048ae4dd81a168e","assets/matchroom/anton.woff2":"d0fa07ff63dd60cbc0e2f58e29c802dca2a5ae0276c999f59c6111ab7bbaec3b","assets/matchroom/arena.webp":"45ab1d864d1e5fde2bd5305b345297022986b5bd160d10034c9f7dc66530037b","assets/matchroom/ballroom.webp":"64088942b784e5b7c4b23e38750d480f2abd8b307d4fc39ea10af3cfe7a66d75","assets/matchroom/barlow-condensed.woff2":"3787a5a419171630e6890cfa47c4da067474d005cd0ff8dc11ec090fdc3ee2b8","assets/matchroom/blackpool.webp":"f5ce47fe14b554c22099afcee5d2ecc33ef62c86e963ac3580a9fc3db7ea8bd0","assets/matchroom/boards.webp":"b8265c2e5388ea5014eab086a49e621dbf8abebf37305ae3532d79525c5d2852","assets/matchroom/booth/gallery.webp":"358ce84c73eda9726e531adc0697a63e8a2617605749ae4493f8879c83f0d215","assets/matchroom/booth/pair.webp":"77c59b18b76d6bf70c6e4136b96aa9c39466b0298a2e0b22e196e1e087cb2faa","assets/matchroom/case.webp":"42cded46b4772c623130321386cb60faa0695c62b1bb3b6e64ca0139c61acb2a","assets/matchroom/caveat.woff2":"891951df5e8b5b0f0bc760d31375405e795c666b5add70437de12d4a6482b33f","assets/matchroom/club.webp":"a77ad27539b57542e7941703a8d6fc98c18ecc1c0261b839ab5fb15c0269d734","assets/matchroom/coast.webp":"69917fd510a4fa1b1c0c98a361705d9624267f03bf809b02e2ea204e88bab9aa","assets/matchroom/copper.webp":"804cfa7bd00580958f4792f366bbe6dbdbae85a2aa46e9b5f9a75abb8790a0ad","assets/matchroom/entrance.webp":"b21c88271dff77161f92ffd105cee1329ca17f78a9dbc141d59cc9e931a70139","assets/matchroom/europe.webp":"a821110403d96275bca4285c9f6d4a792a8822f8089132fbb343c87867ebb498","assets/matchroom/film-comeback.webp":"9beb5f63ac6834af86c728f10a72a55494b8a3d743c9f6b05faf96f31b443c9b","assets/matchroom/film-nine.webp":"b498c12a1465762c5f5819fc8565fec677d8ec5be9fbf69802abe44d7b03b355","assets/matchroom/film-wire.webp":"74e9de25f9c576fdfaf7504f4c194c21144962b48b376005fdac0f72b2efa6ae","assets/matchroom/flight.webp":"49b13d29dd1a9afe21f219f11a9e45207669c7e8bc8bc364b1d489ca56535c8b","assets/matchroom/fraunces.woff2":"0c1f61f79bbc1ee1676e9e84cc062066b4ec64ed48d29b9a18526da5aeab245b","assets/matchroom/gallery.webp":"71a97bf3f34f7e8352219e656c01fae16bfac2c8910ad9ae98c50f4cab437c54","assets/matchroom/grandstand.webp":"c3f71ff826d37419e2db9e6226d1a2244c4e3ed54751c4d1aea7938158ee8403","assets/matchroom/home.webp":"af3232b0b96920df43c63df22931165a92355f639f959f41963f668f69e9cb25","assets/matchroom/honours.webp":"7a5d040ade73a16196148cba2292ccfdfe53a326eaaf85550eeec3702a4a8890","assets/matchroom/jetbrains-mono.woff2":"18be452724bfdc236c074ca94a249a7f41a86752c7d04ab258ce9ed5651f6a7e","assets/matchroom/league.webp":"294f3f14666f9caaf47a325c6244a233d085ad12226be0222afbd21fb1560e35","assets/matchroom/manrope.woff2":"8c2def024c1bf31aacf3624ae3c4d701269b4ec3dc765c04830839f0d36b2d9e","assets/matchroom/marquee.webp":"9c59f241a2a65049d4faad37f348a952af305dab7312279d124cdd0de36aa4ab","assets/matchroom/masters.webp":"31151940e0b3de8e0463e65330c1725b86c6d33fa156f20926dbd9f215044855","assets/matchroom/medals.webp":"79eaf95d3d23521e6fb51791393b78b474583895b472a8ae49b6c9cb2e5e1731","assets/matchroom/palace.webp":"f6c1a4a5dc66cb9b3beedc59297dba40f693a547bdd19aff6cf3109d5a1995fc","assets/matchroom/pavilion.webp":"d1aaf86b47af1480ae881f49b3b6349e31694f583cea5799922a5ecf7a4805ac","assets/matchroom/podium.webp":"31ec83d6d7c06d429b8afbc66f49104a053547a1354b4c464905f0c6f4c836af","assets/matchroom/showtime.webp":"12b35fcacd114b7d35cfeba8784b33e762f0528a9f302c7cec63d709c7073878","assets/matchroom/skytower.webp":"20e6c1f62fa134772da96e6ed4811d20bb7bbb871bfd1f1aaf0d20f73e4d6dd5","assets/matchroom/snug.webp":"0cbd7b3e0150a4f503a31c2c72f3e1cf6b38974c610ff8f1c84bd22e59c51aa0","assets/matchroom/social.webp":"48d913a93e49b600be900942781db40626be8b185d45fabb16d2ff8aacc9e2e8","assets/matchroom/spares.webp":"7b8bba4def9029bae9a3b83cec1e74fc3bd75e7d81fe0eacc8bcbd4d9064043e","assets/matchroom/sunday.webp":"cf84bdc1687d3930e2f05e29637fec28bf2ddce35aa4902309ea9aa3dc7cfb1a","assets/matchroom/terrace.mp3":"e50ca0ae765715dee84100b55895ceddcd77741c32c10610f20b162973c5caf2","assets/matchroom/tokyo.webp":"d2537c74b4660ef8a964fb74d899ad231f63d0fa8f1b3b59b2d505dbbaa7a36a","assets/matchroom/tour.webp":"72ebd2ebab0f5f8c3df1fe632779fe319fa4c66df3dcc58ba50ac00292365be1","assets/matchroom/trophy.webp":"56226ce4c60e86c19db65c62e3cd5553fb6f9296b106c1e679b6c255bf255d4e","assets/matchroom/vegas.webp":"6de02144579811b612cfb068fd56efbbef2f5049c0a91314177149b8a4646b0e","assets/matchroom/walnut.webp":"133237ecea40688500d6b1382f93bd7d236a9a5ed0261d422769215d5256b8ec","assets/music/a1_east_end_rhodes.mp3":"2912fa9f7f01dc644b1b45e42b5ceadef72a69fcd8813eb68a61f1229f219fc8","assets/music/a2_velvet_b3_soul.mp3":"4e90ff6f7d3f2086bda92dfa616ca38792387c8752f8c406e7ea0a5928d2b8cc","assets/music/ambience/crowd.mp3":"f84daa9f8b206b66032ff58776f04cc16e6e8d0a8ce0b5d15d94a9a6af8533ed","assets/music/ambience/pub_ally_pally.mp3":"637f6099e59b4a641dd425fca1232a9d0e1621fb6bd7efa9e636596225c26f46","assets/music/ambience/pub_boozer.mp3":"e9c2d11ea452a4e9652eaa402d817e8d540217fad7f51da9e7dc886fbfc71d7e","assets/music/ambience/pub_league.mp3":"c9cdd95de0fcc8b3ac133bf0dc3eb16b8039e2637c736ccff75ce6d4a16ba859","assets/music/ambience/pub_sunday.mp3":"fe4394c58237ff8f68e60943003638f609739816825b49dddc5834dd97ff1d21","assets/music/b1_sunday_acoustic.mp3":"49742feabd4507a03af8d17d5367850821380fce2f05080f6fced80c02b9414b","assets/music/b2_mile_end_twotone.mp3":"499ddf222c8ec4a66c8b412745cd7b52e24eb65ce5dde4c37e1ed0c66e8152a4","assets/music/c1_velvet_80s_juke.mp3":"6cf0dfc33dbca0ef8c8fcc20a1606b45c206ef0177461dd401c78de6edc0a614","assets/music/c2_ally_pally_walkon.mp3":"b03dba7100ac07583c363bd02fc026c313031e8b5a591d035e47726bbe4f7653","assets/navigation.css":"bc078c5f624b359cffd687889d0f15c3f9a6741cd712892374ec8b2ca9eba308","assets/nights.css":"d7e5917531589f5dd9a77293e7ca25028088096ea08db84b980d9e966b0056f1","assets/oche-view.css":"83f923f2e66347ee780087815f787fc0da92befe9379ef0785e5c1a1b75cb8b3","assets/oche.css":"2a4ef79541b32f0b6acec329c9d625ec14fe3997d309e9a49e28b15c9b645dbc","assets/pad.css":"fcf7a7a000500d1cfb16f2c3282068294d63067ed6b77e783549f5026dd5c865","assets/play-miss.css":"06c4f376cebf5f4bda6e265ff1f58a5ac2202dade3e597b7af2df18632ce25a1","assets/players.css":"505549f40de9dc94df67c528cccea60fb490387fe61ae4dade2420c362aad77a","assets/players/dot.webp":"9f40902b35cd3b47b31ef70fec7141324dcb648cba99a4cb2f1eb6c2f9216c14","assets/players/lineup-01.webp":"423017db692acf1f3701ff4fd174d22c417d8a20979007b9e6816880023ab19b","assets/players/lineup-02.webp":"2b20920d0221e3fdee0bb499ee6b3931d32e0dd248e67c7fb4796396fbf19356","assets/players/lineup-03.webp":"da12404f5be42b2f2c41758cd16c81bc7cf311b56719784506e7c7a78352f206","assets/players/lineup-04.webp":"8e337f62b8e45864e2a269076fb50890bf768d98b91a0721b1019e3aae725983","assets/players/lineup-05.webp":"da27b488acac6ecc60eeb7f6f0662751306bc7d5900e141126251e0c10e64248","assets/players/lineup-06.webp":"c2e7bc04d93a2729ddd1c461dba06962b360025d35bcccc9605c2a4f376dae06","assets/players/lineup-07.webp":"e3d6217e06279eeb31f18399d2b28b6b77ac0dfcad970a635b3b00299a9f90fa","assets/players/lineup-08.webp":"71747bdd5921de1d5df2f73b1fb94f53e8c33f7b289c02639222e26cdee13e1b","assets/players/lineup-09.webp":"aa2478b37908144b932eb6778a3b5aca0dd12b93e2fd1983e216b300e69c0c5c","assets/players/lineup-10.webp":"41b3141d1efc68ac798bbbc67a699dd265bef2ac25aaf2668af600556553833f","assets/players/lineup-11.webp":"53a0ef4c5cd29fe9a65746b98aa0e365eec921e4f4885102519c1db2442210a0","assets/pocket.css":"0f821e51be82df2d9a4be3bd1df8dbcb094354d00a90166644401e3ea6ad8c46","assets/range.css":"95cd1aa282596ae4e043328e5430a345b48635122543c276f4cb9668b996efb6","assets/rivals/big_dave.webp":"1f712abceb24cc8a12d5d32bd24edc862fa31ef265deef5c8239294db5357041","assets/rivals/nervy_nigel.webp":"04c1944c2750b55be572bcb3e509783e16ad989eb34ec99b2e1b018d7f0987af","assets/rivals/pub_shark.webp":"7096d8a5679ed48e45ad683a57988684fecb9805b0ffb00dfddcffcd367a8bc0","assets/rivals/steady_eddie.webp":"fe8a913b5c50d09910bd4bb0d0a5fc9a0aee93dce6589920cdd899f3350b5d76","assets/rivals/treble_hunter.webp":"05efdee9ea1db6b493c386043ecbbbd5d48bb528a7c71d07d4e1f13585c67dd4","assets/route-book.css":"e2ac621730b46ddd7f45b8f666f3d90a110026411de2c8385ce8343ed6041c31","assets/scorer.css":"8e3eddaf4db0c5ad49c15a80eb936fedc3b5f36a52ecc8c68e1803ec8603227e","assets/scouting.css":"2cf6910e46094e360f904336520125c353860a60c30fabac606e1676dc1a6def","assets/season.css":"92a790733da93a7dd4345e91b0e5e0b1501e50792edbc0b0602c98c7b4d2bd7a","assets/stance.css":"bdaa30454f02930b7f88a02abca6d89f08d322265232fd338bc31a523752a85e","assets/tour.css":"fe6e01444a15792427b835547a20d039dd943bb3ff3cb6ab251a0d0a3e0b8a86","assets/treble-table.css":"b8b4dcb5627ff8a563eabcbc3dfa3c28a4674f28fc5426c88901fe198d2bbe53","assets/twenty.css":"a290f2260380b8a6d3d01b3ea384e9bcbbff610ec063a023bf7a49b20a65229d","assets/voice-digests.json":"be935a1f3163f8febe1e9a606998dc642c3c8da4ecdc3ea72fac8d4eb439816e","assets/walk.css":"edb2eb179cb7e084b1f368f3d5bd1d629acec563aaa51313e5a3de1521c9bcb2","assets/wire-call.css":"9f1c0c9661d6b12972bdef1e9d806fe63049bf01694be2a0056b13e4414efcf1","manifest.webmanifest":"4addd9637aee13d356aae333cb70faabcde692f2b8e151c06799e7b8e632221e","src/audio/broadcast.mjs":"e98742c4c1d2962d6885b879761e159c9381b37859fb54fee989257bc5549d2e","src/audio/mix.mjs":"247af6613578a82a498bcce12f410ae0e81f1e1fe79758ab400cdfc2eed5fa79","src/audio/room.mjs":"b2c6cee518f17a039cf254ce84c076986874b3778cb58644cc5773de364f7736","src/audio/voices.mjs":"e555f5dde815d104536a91c43f6dbac3fc2d1f2e3f304bac33b8d0be4c441136","src/bots.mjs":"846f0108735386e03d05720ba5756eca7d78d82f4572e42357fb0628feb6b38e","src/engine.mjs":"5a200012bfd0d53828a52a1f0b835824a4191d0b29e624ade552935c2d1a763f","src/game/academy.mjs":"eb66a38faabf2fae443e6f2c843630534994017427fd6d32d4881055c21fdc1a","src/game/actions.mjs":"2b74dfbf11dcaceb764985f0ee94e7b728611b86024eb49d68295b3864d0089c","src/game/black-white.mjs":"eb09f046b54161a9e628e73939abc6e6fac6d0e751c78e49e30f6a2b0c919155","src/game/calls.mjs":"4f77eccf47df8a5d03bb606e0311238c6343d2f9e5102556ca6cc11e127d1158","src/game/campaign.mjs":"67a974059427c8616c24a821cf03d9c9e0bf5f1a157ca14a492379ef8ed94694","src/game/chalk-duel.mjs":"a2e9ab7eab3e6f469b411a2bbf452eb67736f90a04922e505958971bfedf7280","src/game/circuit.mjs":"f9f790c65bf2ae07e67ee106d93ec0ae838c6a666ddee24577fff2fbf4d8e227","src/game/comeback.mjs":"777308931d19672e5cd32be7b3e645089f97bd6674da0e262f16ce94d372eb36","src/game/commentary.mjs":"413c46c6e6171d39f618516695e089632aaa16eab0ffe49d1903888109fa3666","src/game/config.mjs":"93f16a3ad647df4b602e1eca6ec9998fa5a50addf236f5c257627629d7dcae4d","src/game/delivery.mjs":"4c68fe32a8b2a31bdfd1f1b0843537396a44f7f6b970bbc08063eef9f34fc475","src/game/draws.mjs":"eb3e878f3a5d8d484878125041dc97a3c0aeab3789aae830347f836726322644","src/game/entry.mjs":"75e643eee23eed197e1293068788d66bed5e0a68167da946fba45172b30f3abe","src/game/exhibition.mjs":"05b0e484e9c10d2119cace4e710d97b92949fdafa5d41410504cf92b6960d1ce","src/game/festival.mjs":"80c58ab59e3fb6f8a8dc339592d30bec33a38e089692da2f532a2d07094c0f01","src/game/field.mjs":"fc8b715952bd61ac7bd2182e6bc749ee5b67d9799cc816ec0ab0b5c720ea7999","src/game/film.mjs":"564d8c272cfb5cf0fc159492cd7a4d286cbe5de0489e65258e9d365682a5cf1c","src/game/first-visit.mjs":"472d8187137ab4f93b238ad7cd7d57aefff198ccf1161b2852454f8b0ecc7585","src/game/footwork.mjs":"fc1b017011afb326fcbd8da635e3946b03fe187f9bf27adf776e91f374c515d3","src/game/form-book.mjs":"9cc3aae6533b1c24bf5b6429fe9a48e41b6581f45ae9508e6e5613dfa13dad12","src/game/free-throw.mjs":"cf6874fc8ead9b215f773ac4014e0f4eda6d15fc91f2be75913a820fd3289773","src/game/gestures.mjs":"60b94602a12eebe4ed302e4587facf14c61e613c6920da6bddfc8e8e0a4ba7a1","src/game/grouping.mjs":"434189938aace7b2000f7c9870dbd89212011094474fed4f198958744537c647","src/game/home-bot.mjs":"4d25bfedc3715793ff5f208fcf3bd8ba99115df6250b27716ad5bb9a295c04fc","src/game/home-mark.mjs":"72a822f7a62ca2d7d5a32afb7623d15ab4b7d0a30486ca67fbc042b0974aab21","src/game/home-save.mjs":"b5c41d42406011da9a8bc823fecff56e12dc8af8d62985bc4590b65ffe95204d","src/game/houses.mjs":"bd16312e926793800046f567db668ca230d1caeb498f121fd88d846788218ec0","src/game/interval.mjs":"298cd88648f552429d6ca2b045688ad83f78c01272fd60606042c6dc9f9351fc","src/game/last-dart.mjs":"958eb5e8dd60407f8ec8a26be0431309369310ac7ac8455a9ea8ff7ffe74d07a","src/game/lessons.mjs":"52e105902dca8612abb0aa5883f7fc7896acf37554854fca145daea365108b31","src/game/lie.mjs":"fbc10e0874629378892ad91afaa4e0eb8b3f14c9629f2de7a145a384a111f582","src/game/lingo.mjs":"9234fdef2d4e3fe571f212e5fc57ddfe16d95c43a2e2ec47530d60244ac6ccb6","src/game/locker.mjs":"1beb904674d418c80c85770f4acafb71334224db43079d5119e589c8b1be9332","src/game/markers.mjs":"9319c059fd6043bda0b56cb52f725bbe0f73ed6c2cdffe081c4ce9fb5b4b9ddc","src/game/mastery.mjs":"1395ef393b6455fe56a5faa466b1f00e7ab0743d66683cefd6502ee32c22200d","src/game/orders.mjs":"01bbcd3d1868d85406562d241bf428c2f77b6f7529378ebccfc59675e17f42ca","src/game/pad-input.mjs":"afba7192d0125df58e1227eec473112796c6dfbb098b88c57fbdda74ecb3e24e","src/game/perfect.mjs":"0ef6369cc01614593de8ca537959f2439174ba7c62ae5638f3d6d0e1c525897c","src/game/physical.mjs":"049a6b976270ee904d1e999331256597efa6084a1ebcaad7f9e74e1cc3bb1b28","src/game/placement.mjs":"0702275b2ec66f830bd9d2faad434765a35a4cfb658105cde3bc3a345ff91d60","src/game/play-miss.mjs":"31ced57437e6e4fd0ef60be47670b29c13ab3255ad58e549a74020376e760f10","src/game/practice-book.mjs":"de625205a892d403ee3114f744ba988d1d82cdefc75d38b85c82dd59814ba5cd","src/game/pressure-lines.mjs":"12ffc5d801b3ea0f7899d3562fdf10fd5d1f96aa3e37def7570bce736a08b43f","src/game/pressure.mjs":"89110377a0c05ea734373324bb5bd7c0efc3bc3e09d629dda275610b7bb0ce38","src/game/programme.mjs":"808ec6fac3b46d1ff19fa97929cff199c0669a1a1b7b876617f724875d8b6a88","src/game/race.mjs":"b9c0f4073edd7f00a2de7a3f94420bad585c3fd624bc0fa173fcbde9fdec13e4","src/game/range.mjs":"fe2ff6205199c4a0807652272243099059474835a04aeed3d5ce8c97426fd09f","src/game/review.mjs":"983755b1e1996a00c1f9cbe58d7f6e743c1493abf8b1dec8ce93fe7680b435b4","src/game/rival-kit.mjs":"30acaa97ce04d384d56d3065cacc3d7a0b68249a15be9d283043cfe6eef40b61","src/game/rivalry.mjs":"ed6426fada1f5ccf8615042e693aa9fe2f4bc7484734d66a1bb6db870b53e85d","src/game/route-book.mjs":"37d3a571157d3af7db5b37238360aa993117e7b43679ee54adb24be7598a75bf","src/game/route-guide.mjs":"e2773dd7d198562aee331540b09a19eb9546659588c49c46e17fe7f2dfc1ff6b","src/game/routine.mjs":"71cb5772b0722b281e9aed4a7367baf5123a8c5026588f658950af3da19fc459","src/game/same-double.mjs":"230dbf0df7872f21ae3874714aad22429cf72cdea408bf3ac435e168da4df7d4","src/game/scorecard.mjs":"c4180062fe0c38fdc30d5d8c8f3eaa146ec15fd7a524387574a56d7097314c8e","src/game/scouts.mjs":"51d7d0384d8a8c17c86e2a5056bb398b9204f0305e0a694f6ccf68a387469d61","src/game/season.mjs":"8fa6155e763f5e5588ec062e069e467cdc647a53345306729151e7f707805991","src/game/splits.mjs":"24e93fde4ac533a8029ea26a0c931db72df5ff201467ad2639735a659217ec0e","src/game/tactics.mjs":"c3e7face5285ed7dff13e64a7d37599b12e6cdea18ed0efb4a5d0d748f948967","src/game/throw-cycle.mjs":"23f5f75a247e4e1c319a30c9e428b0dd68a51044863eb62cc11aac57bb63b3fe","src/game/transfer.mjs":"69b2f183fb805da062cc0cc31035159f53eb7e3ee28341bdd79a70c7f66d3552","src/game/treble-table.mjs":"95d89b1b673a83e8f8a17cc5d15178547189bc4d2857c5d7ca7e4a395b357276","src/game/trophies.mjs":"39277805e48d15fdb6cbcc780ede5f20666a0b9201b75665e713ef47b11954e2","src/game/visit-pace.mjs":"1a0f93fe498d3da6a9ed1868251600dcce2072f74b7f91b1e676cc40d6570347","src/game/visitors.mjs":"941637d679fd698103854c184dbdf0dc633ba9875f46f806200995ac8db08458","src/game/wire-call.mjs":"8e49058bf484aa1791e82dac27cfcddf64cbc33de548d4ed9a46a282cc41a82c","src/main.mjs":"671299df7985cbf7f40bb88100fef24272c7057f8095dafb8922ce98c12c3209","src/pro-routes.mjs":"8eae5705c41ceaa0d674690b853c5234ef857e7ebceb6d4a650a0aff7726e988","src/render/anatomy.mjs":"ceac3c87821cea177b73b7ccb663e46889d7e10f16695e5c18a67eb2141e1206","src/render/atmosphere.mjs":"27fce9b8d0d979dac61e22746950e0526ec68efbe9cdbee7fb5455147d6e8b95","src/render/backroom.mjs":"c614599bdf1b2270afaab2afa96a794e3cb1ead8b171db1113610713f9dfcce1","src/render/baize.mjs":"85aeff41cf55da4d87a8384159d2ec25f10c0573949ecc85769f8a38f9477573","src/render/board-kit.mjs":"068e0a7f5fa3582b54d54841cc77d04c5fe73487c19ec3184fedcd1f121ca4fe","src/render/body-block.mjs":"c2fb0790b828e16c1f118423521a7e6d412372472b845c25365e228d5ba43d29","src/render/booth-action.mjs":"c6f164a92ba9b3cd1b3a4e2a1cc18946ce5109629e7526ae40d94ec51905a499","src/render/booth-cast.mjs":"f12e12edf33281166ef88b5d9d2d20d70b62f1e34a608265c9e4f481ae0e7b4e","src/render/booth-fits.mjs":"3765bb22b29124e7123c4ccbae98d70faf190d6aa42649b9f01d4cfec17876bb","src/render/booth-groom.mjs":"d0dd40e04de9598f91e34bb17bd5f56275099732f360365d9fde2b6398f1c09a","src/render/booth-set.mjs":"a70193e5fcd1c983f74b285a9d436a8f583706697b18ae7367d9152a6390b0fe","src/render/booth.mjs":"f6223a6be757ef1193973c41c209e82fe7d3ce1ce356dd7862ad94177503c2f7","src/render/changeover.mjs":"e3b21d41adc9d0cf3391f178654d6b8d810e3c59ebfe39320f35ff81eb6505b6","src/render/collect.mjs":"b149f8992c4d43ce0e2123e27eb618f681a428e915eecff98b9317d84aca768a","src/render/dart-rig.mjs":"890cb48db177317b8e268730acaae52a49eae4e39232b21576ca7dec22d17e34","src/render/decider.mjs":"70d2e94e15bc7b8230f8b27269703df25ab195de3fbe25c6258894e4f36c08de","src/render/digits.mjs":"fb68d8249c89f8d31dcfab77334be10505765b29c1e8a921018b28a79d3797f9","src/render/drape.mjs":"98734d059c893679f841813bf97ceef2090da11e1d99dc9087238d06f2ee32bf","src/render/entrances.mjs":"9be4743f167657b58be77d14ff6324286c74623bf08332eb7cc5a6b5ba974cab","src/render/face.mjs":"b37bf40900643856aa46d84d86f3cf8cf48941ea9ff56b3a276e18d8e835397b","src/render/fit.mjs":"38c7c4fb6ca76bcb811dc649dd51fe3a1c58621a171b35a653121f953f7bc937","src/render/flight.mjs":"6146cb31c89820812c9f1fc0b3640147fe6b134886182afe3fb1f0d3b7b44653","src/render/form.mjs":"ca52d0dde0d92ae078ccec21965efd31d1e6b9db481dcdac3304bf423586818c","src/render/geometry.mjs":"ae8520a29da8a0254b45f8f48dc1793e599a7779f9d51e86a454ce81f0519f1f","src/render/grip.mjs":"d0cb0d64609daf85629165f6cc9b228c2c9791a05401af8f42dce98647c6f1b7","src/render/groom.mjs":"9dc5355343f5d50e37de4d859adb3148a2fda016a67571f8c5c59d9990085a95","src/render/hand.mjs":"17bb5d8dadc001fdc3ab7e03e1dfe38a985d76a10cd741b3cabf4078204471ba","src/render/home-ring.mjs":"7021f862a36591ac994e4cf6f8e6340752713bdd8d4ebe2ddb6af533e3ba0e16","src/render/home-wall.mjs":"183f13914272bcfa0cf2c1f09fa425fe5577044f54ee189d69700fd76bc19e86","src/render/impact.mjs":"8981f75297dee2bc610ccf7b21ae7f4295121b6b1053698bf2f3cddac1ec2c2d","src/render/jersey.mjs":"d5e6dd2a876f6fed67e8ba174c2cd92f9604de4e492ceb6d73092353d5100272","src/render/keepsakes.mjs":"d571b0783890b3a2d609f1198574aeabb9dcc5208a43763756fb5a836f2b1940","src/render/kit-light.mjs":"8da8312e9554888e7f16de7739b112694ef57dee80fa39fbd3c74ac108e706f4","src/render/kit.mjs":"fdee8d75834934821682fb07a82b193bdd06e53f97641e63d05506e66bb80a09","src/render/landing-lens.mjs":"f5bd93318edaf9f8919a10feea122cf5fd5d55f955f26a8972b98f1caebad8e4","src/render/lane-flight.mjs":"d98c1f761730b02f2786f6b4d95777acd77d6834f4a1ea460103c5ba388f0082","src/render/lie-camera.mjs":"6cab33dc31132a3c19a73f07818340fc6846d06c54c0d0a014ba67d5db184cab","src/render/lighting.mjs":"89c3a72b3c3ab8bb4bd4e12dc3a7c22ee8605abb23a83a2ca4ec4b4496551583","src/render/limbs.mjs":"a1da30b631016bac519cb9e44e2ac9d145d5ead9e61223d39b21c866f312bc60","src/render/marker.mjs":"74922a13585e9193c8e5862338ba4690a48bf655920410421d170cfe6cbfbcce","src/render/mini-studio.mjs":"8566cf683126dbcfc8f99f93d24d17144e1ec9a3ba8b3561b969e92c6ef8de1b","src/render/mounts.mjs":"2ed07badaa4d638b711781f81ee39fddf08d6f35386aff2f3f76b96a462f7117","src/render/number-ring.mjs":"39af13088e303a0a33ec3a476b725597bcef2a30210a4c713862c715fa935645","src/render/paint.mjs":"5351d51aa651c7378e48d31cc79162a230b9244a40f932db7b5fc6da0fae2749","src/render/pavilion.mjs":"aabf0a6a8d934d7b72888ceff088258b4d4249cf4604d4e4db79579458cecdb6","src/render/persona.mjs":"3965fe7c84139b9dca097e28fa210af73467e1bb4abba06183395a2f4ce6a9e0","src/render/players.mjs":"a1679b975a7cd14ae3a17cb99527b65f65412fe508ee2b93fc3f908d4642d7b6","src/render/posture.mjs":"221e7da0e59182abb784a2ec50e02b6901e5e209913b7a37c7ebd58c86890550","src/render/props.mjs":"1c40cd71924eb506840d6594b2d2ef5675ac6b8d42babbca3c956754ce95535b","src/render/quality.mjs":"9c913d3f9e8202f03157eace5de15704ee435831a432bb81a9d3292bc07bf3bb","src/render/reactions.mjs":"8138cd41f4cfa6d885a113c2a6b6ef58d8c98d052056a4a0a824c6bc19c356f9","src/render/respect.mjs":"762b971c284aed8ec21bdf8474155b44aabaae95d4e903475fb2d9784f259c86","src/render/result-lens.mjs":"089fad963675d3ac8a97e9dcad7cf70aebc4d221691d04c6bc271958eabccb83","src/render/riff-hair.mjs":"146466ffe397ce728ecb48d25a862765dc98987e5556593a2e45b86b4d90c1bc","src/render/rival-dart.mjs":"9f6dc7b8100bbd2f2ab022d9383c40050094636d2d42f21612caede951cac7a4","src/render/runway.mjs":"31f4b3ece55ad18f6a87294793996cadad5c64a55a2f1ee6352806ad99fb6e90","src/render/scans.mjs":"7b73689420241a50a617158c95447da2ef11a2a416558da523911da72850a046","src/render/showcase.mjs":"df046761fada7ac11cf76310c308e176620314bded0a3a4e9bea8a25cfb6b4ab","src/render/souvenirs.mjs":"527a173d481f7c9279246328d7723890b93ecb8441e309ec888f6a0c98c449d3","src/render/stroke.mjs":"9631c5711b4c72812a5b0292092b015e7652baac28d17ece15991123c297ea2c","src/render/suspension.mjs":"13d697ae390668c6eba04e44710bd32d71d2137eac94f3bc7dc368634700b67d","src/render/tailor.mjs":"6aa4deb8b53a350dd915ab02d0a3b34dcf760a99fc4d159750b217653a5a7c93","src/render/terrace.mjs":"54c8dc5264de9484cb3a13230d6a291f049a518bbeccbea039d12e1e108fa381","src/render/textiles.mjs":"6441b183d6e18ca10baac6f1e9be70ae2b274cd16660c5804ce41c67c3af1c60","src/render/textures.mjs":"56e8d18f1c8c6fdaa61a1e871631a123a6cb3eeb0f1ae8ee751ac72e3c6f31ae","src/render/trousers.mjs":"d447d61205fc19484640f68fe93c66774bda942a39279b249422ee395f89b1c3","src/render/walk-on.mjs":"33b8c51baba4e3876b9bbed7c3ddb18b31db899cdf7996942a1c45ffd97f75cb","src/ui/academy-entry.mjs":"4cd64a2551cb641305e78d2b76664fc976021a06bfdae2f88267e6df38c70ead","src/ui/academy.mjs":"bccf069b56ad1f2f1bee55efa45c21f795eb5c817f2d7e60df87be2435c8f9a7","src/ui/banter.mjs":"56a32f8d8d5d32b655762abc6c5d0fd19a4ef51af4137e7ac11a8858365d6c57","src/ui/bulletin.mjs":"9a8c194105676622301cf4c2a5b9dcd01c221f6708bd7f84fb5a368f405fd9b6","src/ui/cabinet.mjs":"9da6650708f3af265c3dd637151fc1c550d8074862bd5cfe51793309047132b8","src/ui/call-film.mjs":"2566ae4b9344f193d5d14a4b0ed84df43cf30f3bf4de1b6ab746bbc3a9f47de7","src/ui/campaign.mjs":"f85de121c09f6a26d7819bdc2dc223c40cda748cefa696d79d0417ab1fb33bc6","src/ui/cast.mjs":"47a8587ae35143c77e6a25e274dc1bb7eb7a0401d635a712f4aab6f31d14526c","src/ui/chalk-duel.mjs":"d3dc9242e87850abfff3bd2166d4a5c665cba8c16c586dec3d3c01a07835fb04","src/ui/chalker.mjs":"33a4be4c6f87d2f3702216c75f1ace1bd72f2111e6ef8e1f16e48ab062110548","src/ui/chalkpad.mjs":"00c088ea8321c33ddbeb90bd06940a8451e38eae246ae894b8a723b315367e14","src/ui/club.mjs":"60ea23100758f6dc4d67660665d528bbbfd28fade729927584d7fea4bbc71164","src/ui/collection.mjs":"43bf3ed378c47c6a9a397f400549f62c79cecbfb54758eae71ec572b758c3cb1","src/ui/commentary.mjs":"ea45b0bc4a27ec3b8235a60dd20c0c80bd3b2bb19cee0cbaba37a5eeff170502","src/ui/cover-view.mjs":"e2ef7b215a82668ef2f7b7e352b43010ac19a252daead6180af7e12cdc9616b7","src/ui/daily.mjs":"d6affca8c6bdbfbb9671a2d842143ce4fbce0b8ebad7adf619d2b8756462e0fb","src/ui/diary.mjs":"bc0b446cac4d301649f0cd35191810c3b79b22760726ff0ba76c415875ecfc75","src/ui/events.mjs":"d5295e159f80a4295d940f44788eef7d651ec6f8ab637c9734c85fdd9b60e370","src/ui/festival.mjs":"06f723e07b410e19cecf38ec3e40e070edcf87cc14d6fe08903134da519ea9c0","src/ui/film-study.mjs":"4bfdf465a10ecd860719a3adaaa3769b3b5362973c770bba8dd5148c6198d186","src/ui/film.mjs":"ddb8fa00496c07c21d85093049e9bea0f3ffccfea8d0e3e32dceca4d9f3cb048","src/ui/first-visit.mjs":"f88052d2e6012590904ebf2a4b3969628dbd3b36daf38105562dfde62b7ee7bc","src/ui/footing.mjs":"f03d6c088bce6f9f19beb7f2336623fa15096fad14a639079aeef8e746995643","src/ui/form-book.mjs":"d5c6776d86df8a20f78aac43862f025a70efd2e7a231912b3e4153ef2c57ce63","src/ui/foyer.mjs":"f5f9eb75d51600389a6d2b7af283d033f36876278f738422852c5fc67d7a9ccf","src/ui/gamepad.mjs":"a1cced57739d22c0b3943cf433274c681ee5f22c1b676b5b0fb76bf6b4e8e7c6","src/ui/gear.mjs":"32916066b11177ae34f75ecef89feb84eaf1cb4c8a5dfc1465d0c7bdef13cb49","src/ui/golden44.mjs":"1e69e95414f55f21a1a98dcfc4f196714f948871bd91ff6703fc20c3608a7095","src/ui/group.mjs":"db56322a90e3c9adba8732f13cb2998e99dae0939f96b62fcb1c4c5180b73af3","src/ui/home-board.mjs":"b9e84ac00d15eb4e322241c8eaf8baab9ed506319feea69902598110d6d3a89c","src/ui/home-spot.mjs":"dab510b2f2fed55f78c6c0f1e8431db0b31b6090d61bb9addd916188b128cb19","src/ui/input-desk.mjs":"348413bc7828dd29eef0aa18ea145e8405c1510afb95df33b21294ef349af75f","src/ui/interval.mjs":"7b2bc560ca18051a6855b649d5cadeb749b479f662a0e7adff027483422aee00","src/ui/lesson-guide.mjs":"95caf7d4e574690191b543c98ca46930634299ff2bc927b7577411e015487aa5","src/ui/lie.mjs":"4bbfb9e5b80650bb64db1ece1985cf07892c02fdf7ee0bb34848b561c9cf128e","src/ui/locker.mjs":"2d4f8d063cd99033b396e445b8c55c9c3ea930491eae3566403c91cd4d4fd5d3","src/ui/matchroom.mjs":"fbcf0eb833cc478e1d96f4a3e4ccebe83f552d1fa582a2c965d796af66cdd67a","src/ui/optic.mjs":"08de7ce793fb20a77b509534d8425aa520f9e8eda771695315e5f8ce39622988","src/ui/pad-nav.mjs":"c78b0553a8a174e7f2238fcd09d4e13ae3bbdbc3c22275a31db8db4209d6f3c4","src/ui/pause.mjs":"ba8d1cbbabbcb0fc742a412a5fa7d17499fc0af0877fb293955adf7bb9c0fd2e","src/ui/perfect.mjs":"d2a62e350c9aceb23e6feff6cf54517280529b56f1b282b4231cca8fcaba72f1","src/ui/play-miss.mjs":"9f1aa70690a0b485e3922cb2bab61fd78130e7da372d8a6760d96b7eb583c8a0","src/ui/portraits.mjs":"b9290a8e3a805094f331be51b72092a5a5ceba9818a2b017136436f6e8ac3134","src/ui/practice-phone.mjs":"31e65b20fae268bb7922d28e361803053ee46dd927f08e07ad20556ee4c13bb3","src/ui/pub-modes.mjs":"51bed46e6ea9c435c0b6f2e01e0c10e3656f9d0ae4042fddaf1b2666184454f3","src/ui/range.mjs":"58599e125362b1e96538e6b6bdc3b32c88510b763d4e8137791cc728e03c511c","src/ui/real-oche.mjs":"8e7a2df2ba18af5fbf839c24def119433525bb70ff31b0caf6685206d707104c","src/ui/rehearsal.mjs":"cd48eb37ef73ca813220e345b6201b26bcdbbffb4485a6d9dce65cc2342a7178","src/ui/review.mjs":"adb16871b03273802facd228c84ebd335f9ac4214d3b5d4d2cc5549b12892ddd","src/ui/roster.mjs":"8cbb353dda7be840a11b5e73e64ee0d43ca6df1d2a4234e67475110eac47ffa4","src/ui/scorecard.mjs":"fc77bbb5b0f669ab086db762ac7d87056d8ccddaf12645c306b0f9c7d2893c3e","src/ui/scorer.mjs":"4755cc5d35e72dc86b50c00b53fd51e79524ea1d234eed2f9de9203b6e67f5d4","src/ui/season.mjs":"82713e011f6ee54e5c54c3880cb657ffe7bd7ca9b5ceb4528a22f268554075cd","src/ui/sight.mjs":"b6decc4353e161ed34b70207f2141bdd672c2f80e94f61bf218b660721687e0c","src/ui/speaker.mjs":"b04a730a68510529696cfa56656593be71f1ba3d6a6e0b1eab92757103340431","src/ui/stage.mjs":"4569106c8c4109421c4803e33af4ee265eedfb81c79a4aa8de477ba89b1bc52b","src/ui/stance.mjs":"de088d606039dcabe32314f0257a8d09f77b2a99b954561b18e037168679dd22","src/ui/transfer.mjs":"abb41e7cbb3ecc262498d386802d9f386ad9b50b21b6b87a5a9ff5fcae2c87aa","src/ui/treble-table.mjs":"2f02e95d8f005843e547e8182455450f228d587338c4d082e9b6fba75d41ae23","src/ui/trev-portrait.mjs":"e212380b4e95c463c40a8c3087bcbd60127ebfa92021b2cf8aefcb8df3632680","src/ui/trophies.mjs":"a86205382208fa3ca3db994282fcefd320b958649ea3684a15fe4cb90cd3b1e3","src/ui/twenty.mjs":"babcb4b4595eb4e1be01279c812e414f8144f1b44ff698232bd3fb10f1745499","src/ui/venues.mjs":"7351a43b885f0901ff363e7e5b3c20836af4697d8180bc95f467b13027c0dd4e","src/ui/view-tip.mjs":"cbed9e9d83911e7ed119e583aaf1820bf107846973b5cc96c904c56c9f040bc6","src/ui/visit-lens.mjs":"d33a0e398ee8d252444d168a1f7c35a99d09f3423d23b9b72139533512972002","src/ui/visit.mjs":"c72e88218cc02b0ca43eb6f71974d7609ac0a9a9f840da3e0c4d086d898c0c3f","src/ui/wire-call.mjs":"6378d41dcdb806a76b2678d3cb5b172e1b56755c3907885b15fca1ccfa795613","vendor/three/three.module.min.mjs":"3e690ac7d180b0aadf0891bea39eec643e29e2d3e75c99b18689518665f69ba6"};
const CORE_PRECACHE_URLS = [
  './index.html',
  './oche_light.html',
  `./vendor/three/three.module.min.mjs?${CACHE_TAG}`,
  './manifest.webmanifest',
  `./assets/oche.css?${CACHE_TAG}`,
  `./assets/matchroom.css?${CACHE_TAG}`,
  `./src/game/orders.mjs?${CACHE_TAG}`,
  `./src/ui/matchroom.mjs?${CACHE_TAG}`,
  `./assets/nights.css?${CACHE_TAG}`,
  `./assets/matchroom/booth/pair.webp?${CACHE_TAG}`,
  `./assets/matchroom/booth/gallery.webp?${CACHE_TAG}`,
  `./assets/commentary.css?${CACHE_TAG}`,
  ...['ui/commentary','audio/broadcast','render/booth','render/booth-cast','render/booth-action','render/booth-fits','render/booth-groom','render/booth-set','game/calls','game/commentary','game/programme','game/draws','game/race','game/campaign','ui/campaign','ui/diary','ui/bulletin','game/throw-cycle','game/gestures','game/routine','game/footwork','ui/footing','render/board-kit','game/film','game/perfect','game/same-double','game/comeback','ui/film','ui/perfect','ui/call-film','ui/speaker','ui/visit','ui/film-study','game/circuit','game/visitors','game/tactics','game/scouts','ui/roster','ui/events','game/lingo','ui/banter','game/trophies','ui/trophies','game/season','game/scorecard','ui/scorecard','ui/season','game/festival','ui/festival'].map(k=>`./src/${k}.mjs?${CACHE_TAG}`),
  `./assets/cabinet.css?${CACHE_TAG}`,
  `./assets/season.css?${CACHE_TAG}`,
  `./src/game/field.mjs?${CACHE_TAG}`,
  `./assets/calendar.css?${CACHE_TAG}`,
  `./assets/players.css?${CACHE_TAG}`,
  `./src/ui/portraits.mjs?${CACHE_TAG}`,
  `./assets/scouting.css?${CACHE_TAG}`,
  `./src/game/rivalry.mjs?${CACHE_TAG}`,
  `./src/game/pressure.mjs?${CACHE_TAG}`,
  `./src/game/pressure-lines.mjs?${CACHE_TAG}`,
  `./assets/walk.css?${CACHE_TAG}`,
  `./assets/range.css?${CACHE_TAG}`,
  `./assets/home-board.css?${CACHE_TAG}`,
  `./assets/checks.css?${CACHE_TAG}`,
  `./src/game/physical.mjs?${CACHE_TAG}`,
  `./src/game/transfer.mjs?${CACHE_TAG}`,
  `./src/ui/transfer.mjs?${CACHE_TAG}`,
  `./src/game/houses.mjs?${CACHE_TAG}`,
  `./src/game/range.mjs?${CACHE_TAG}`,
  `./src/ui/range.mjs?${CACHE_TAG}`,
  `./src/game/home-save.mjs?${CACHE_TAG}`,
  `./src/game/free-throw.mjs?${CACHE_TAG}`,
  `./src/game/home-bot.mjs?${CACHE_TAG}`,
  `./src/game/home-mark.mjs?${CACHE_TAG}`,
  `./src/game/black-white.mjs?${CACHE_TAG}`,
  `./src/ui/home-board.mjs?${CACHE_TAG}`,
  `./src/ui/practice-phone.mjs?${CACHE_TAG}`,
  `./src/render/home-ring.mjs?${CACHE_TAG}`,
  `./src/render/home-wall.mjs?${CACHE_TAG}`,
  `./src/ui/group.mjs?${CACHE_TAG}`,
  ...['film-nine','film-wire','film-comeback','boards','palace','masters','blackpool','copper','coast','europe','tokyo','vegas','case','gallery','grandstand','ballroom','skytower','social','marquee','pavilion','entrance','podium','trophy','medals','honours','tour'].map(k=>`./assets/matchroom/${k}.webp`),
  `./assets/players/lineup-01.webp?${CACHE_TAG}`,
  `./assets/players/lineup-02.webp?${CACHE_TAG}`,
  `./assets/players/lineup-03.webp?${CACHE_TAG}`,
  `./assets/players/lineup-04.webp?${CACHE_TAG}`,
  `./assets/players/lineup-05.webp?${CACHE_TAG}`,
  `./assets/players/lineup-06.webp?${CACHE_TAG}`,
  `./assets/players/lineup-07.webp?${CACHE_TAG}`,
  `./assets/players/lineup-08.webp?${CACHE_TAG}`,
  `./assets/players/lineup-09.webp?${CACHE_TAG}`,
  `./assets/players/lineup-10.webp?${CACHE_TAG}`,
  `./assets/players/lineup-11.webp?${CACHE_TAG}`,
  `./assets/players/dot.webp?${CACHE_TAG}`,
  './assets/matchroom/club.webp',
  './assets/matchroom/home.webp',
  './assets/matchroom/showtime.webp',
  `./assets/tour.css?${CACHE_TAG}`,
  `./src/game/delivery.mjs?${CACHE_TAG}`,
  `./src/game/route-guide.mjs?${CACHE_TAG}`,
  `./src/game/form-book.mjs?${CACHE_TAG}`,
  `./src/ui/form-book.mjs?${CACHE_TAG}`,
  `./assets/analysis.css?${CACHE_TAG}`,
  `./src/render/riff-hair.mjs?${CACHE_TAG}`,
  `./src/game/lie.mjs?${CACHE_TAG}`,
  `./src/game/markers.mjs?${CACHE_TAG}`,
  `./src/render/lie-camera.mjs?${CACHE_TAG}`,
  `./src/ui/lie.mjs?${CACHE_TAG}`,
  `./assets/lie.css?${CACHE_TAG}`,
  `./src/game/visit-pace.mjs?${CACHE_TAG}`,
  `./src/game/entry.mjs?${CACHE_TAG}`,
  `./assets/pad.css?${CACHE_TAG}`,
  `./src/game/pad-input.mjs?${CACHE_TAG}`,
  `./src/ui/gamepad.mjs?${CACHE_TAG}`,
  `./src/ui/pad-nav.mjs?${CACHE_TAG}`,
  `./src/ui/input-desk.mjs?${CACHE_TAG}`,
  `./src/ui/view-tip.mjs?${CACHE_TAG}`,
  `./assets/home-spot.css?${CACHE_TAG}`,
  `./src/ui/home-spot.mjs?${CACHE_TAG}`,
  `./assets/first-visit.css?${CACHE_TAG}`,
  `./src/game/first-visit.mjs?${CACHE_TAG}`,
  `./src/ui/first-visit.mjs?${CACHE_TAG}`,
  `./src/ui/stance.mjs?${CACHE_TAG}`,
  `./assets/stance.css?${CACHE_TAG}`,
  `./assets/gear.css?${CACHE_TAG}`,
  `./src/render/kit-light.mjs?${CACHE_TAG}`,
  `./src/ui/gear.mjs?${CACHE_TAG}`,
  `./assets/route-book.css?${CACHE_TAG}`,
  `./src/ui/visit-lens.mjs?${CACHE_TAG}`,
  `./src/render/mini-studio.mjs?${CACHE_TAG}`,
  `./src/game/rival-kit.mjs?${CACHE_TAG}`,
  `./src/render/rival-dart.mjs?${CACHE_TAG}`,
  `./src/game/route-book.mjs?${CACHE_TAG}`,
  `./src/game/last-dart.mjs?${CACHE_TAG}`,
  `./src/game/practice-book.mjs?${CACHE_TAG}`,
  `./src/ui/treble-table.mjs?${CACHE_TAG}`,
  `./src/game/treble-table.mjs?${CACHE_TAG}`,
  `./assets/treble-table.css?${CACHE_TAG}`,
  `./src/ui/cover-view.mjs?${CACHE_TAG}`,
  ...['wire-call','play-miss','chalk-duel'].flatMap(id=>[
    `./src/game/${id}.mjs?${CACHE_TAG}`,
    `./src/ui/${id}.mjs?${CACHE_TAG}`,
    `./assets/${id}.css?${CACHE_TAG}`
  ]),
  `./assets/twenty.css?${CACHE_TAG}`,
  `./src/ui/twenty.mjs?${CACHE_TAG}`,
  `./src/game/placement.mjs?${CACHE_TAG}`,
  `./src/game/splits.mjs?${CACHE_TAG}`,
  `./src/game/review.mjs?${CACHE_TAG}`,
  `./src/ui/review.mjs?${CACHE_TAG}`,
  ...['game/academy','game/actions','ui/academy','ui/stage','ui/sight','game/lessons','ui/lesson-guide','ui/rehearsal','render/players','render/lane-flight','render/pavilion','render/marker','render/decider','render/changeover','render/collect','render/respect','render/baize','render/fit','render/body-block','render/drape','render/tailor','render/textiles','render/trousers','render/posture','render/walk-on','render/runway','render/anatomy','render/digits','render/form','render/face','render/scans','render/paint','render/persona','render/groom','render/limbs','render/hand','render/grip','render/flight','render/stroke','render/jersey','render/keepsakes','render/suspension','render/atmosphere','render/terrace','render/backroom','render/kit','render/mounts','render/props','render/souvenirs','render/entrances','render/reactions'].map(k=>`./src/${k}.mjs?${CACHE_TAG}`),
  `./src/render/result-lens.mjs?${CACHE_TAG}`,
  `./src/render/landing-lens.mjs?${CACHE_TAG}`,
  `./src/ui/optic.mjs?${CACHE_TAG}`,
  `./src/ui/cabinet.mjs?${CACHE_TAG}`,
  `./src/game/exhibition.mjs?${CACHE_TAG}`,
  ...['sal','silk','dot','flash','kit','ice','gauge','chip','rory','len','mo','nell','marge','pip','brock','ida','reg','vera','basil','ezra','dino','nora','eli','pearl','rhea','frank','gus','ada','raf','pat','stan','ivy','vito','flo','tess','alf','joy','lex','remy','zap','sid','riff'].map(k=>`./assets/exhibition/${k}.webp?${CACHE_TAG}`),
  `./assets/matchroom/sunday.webp?${CACHE_TAG}`,
  `./assets/matchroom/league.webp?${CACHE_TAG}`,
  './assets/matchroom/arena.webp',
  `./assets/matchroom/arena.webp?${CACHE_TAG}`,
  `./assets/club.css?${CACHE_TAG}`,
  `./src/ui/academy-entry.mjs?${CACHE_TAG}`,
  `./src/ui/club.mjs?${CACHE_TAG}`,
  `./src/ui/scorer.mjs?${CACHE_TAG}`,
  `./src/ui/foyer.mjs?${CACHE_TAG}`,
  './assets/matchroom/flight.webp',
  './assets/matchroom/snug.webp',
  `./assets/matchroom/snug.webp?${CACHE_TAG}`,
  ...['anton','barlow-condensed','manrope','caveat','fraunces','jetbrains-mono'].map(font => `./assets/matchroom/${font}.woff2`),
  './assets/favicon.svg',
  './assets/apple-touch-icon.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/matchroom/spares.webp',
  './assets/matchroom/walnut.webp',
  `./assets/matchroom/walnut.webp?${CACHE_TAG}`,
  './assets/voice-digests.json',
  `./src/main.mjs?${CACHE_TAG}`,
  `./src/engine.mjs?${CACHE_TAG}`,
  `./src/pro-routes.mjs?${CACHE_TAG}`,
  `./src/bots.mjs?${CACHE_TAG}`,
  `./src/game/config.mjs?${CACHE_TAG}`,
  `./src/ui/interval.mjs?${CACHE_TAG}`,
  `./src/game/interval.mjs?${CACHE_TAG}`,
  `./src/game/locker.mjs?${CACHE_TAG}`,
  `./src/ui/locker.mjs?${CACHE_TAG}`,
  `./src/ui/venues.mjs?${CACHE_TAG}`,
  `./assets/locker.css?${CACHE_TAG}`,
  `./assets/navigation.css?${CACHE_TAG}`,
  `./assets/case.css?${CACHE_TAG}`,
  `./assets/finish.css?${CACHE_TAG}`,
  `./assets/broadcast.css?${CACHE_TAG}`,
  `./assets/foyer.css?${CACHE_TAG}`,
  `./assets/match.css?${CACHE_TAG}`,
  `./assets/scorer.css?${CACHE_TAG}`,
  `./assets/pocket.css?${CACHE_TAG}`,
  `./assets/oche-view.css?${CACHE_TAG}`,
  `./src/ui/pause.mjs?${CACHE_TAG}`,
  `./src/ui/collection.mjs?${CACHE_TAG}`,
  `./src/render/showcase.mjs?${CACHE_TAG}`,
  `./src/game/mastery.mjs?${CACHE_TAG}`,
  `./src/audio/mix.mjs?${CACHE_TAG}`,
  `./src/audio/room.mjs?${CACHE_TAG}`,
  `./assets/music/ambience/crowd.mp3?${CACHE_TAG}`,
  `./assets/matchroom/terrace.mp3?${CACHE_TAG}`,
  `./src/game/grouping.mjs?${CACHE_TAG}`,
  `./src/audio/voices.mjs?${CACHE_TAG}`,
  `./src/ui/cast.mjs?${CACHE_TAG}`,
  `./src/ui/trev-portrait.mjs?${CACHE_TAG}`,
  `./src/ui/real-oche.mjs?${CACHE_TAG}`,
  `./src/ui/daily.mjs?${CACHE_TAG}`,
  `./src/ui/chalker.mjs?${CACHE_TAG}`,
  `./src/ui/chalkpad.mjs?${CACHE_TAG}`,
  `./src/ui/golden44.mjs?${CACHE_TAG}`,
  `./src/ui/pub-modes.mjs?${CACHE_TAG}`,
  `./src/render/textures.mjs?${CACHE_TAG}`,
  `./src/render/number-ring.mjs?${CACHE_TAG}`,
  `./src/render/geometry.mjs?${CACHE_TAG}`,
  `./src/render/lighting.mjs?${CACHE_TAG}`,
  `./src/render/quality.mjs?${CACHE_TAG}`,
  `./src/render/dart-rig.mjs?${CACHE_TAG}`,
  `./src/render/impact.mjs?${CACHE_TAG}`,
  ...['trev','kev','bev'].flatMap(who => ['hype','neutral','proud','tease'].map(face => `./assets/cast/${who}_${face}.webp?${CACHE_TAG}`)),
  './assets/cast/trev_neutral.webp',
  './assets/cast/trev_proud.webp',
  './assets/cast/trev_tease.webp',
  './assets/cast/trev_hype.webp',
  './assets/cast/bev_neutral.webp',
  './assets/cast/bev_proud.webp',
  './assets/cast/bev_tease.webp',
  './assets/cast/bev_hype.webp',
  './assets/cast/kev_neutral.webp',
  './assets/cast/kev_proud.webp',
  './assets/cast/kev_tease.webp',
  './assets/cast/kev_hype.webp',
  `./assets/rivals/big_dave.webp?${CACHE_TAG}`,
  `./assets/rivals/steady_eddie.webp?${CACHE_TAG}`,
  `./assets/rivals/nervy_nigel.webp?${CACHE_TAG}`,
  `./assets/rivals/treble_hunter.webp?${CACHE_TAG}`,
  `./assets/rivals/pub_shark.webp?${CACHE_TAG}`,
  `./assets/music/a1_east_end_rhodes.mp3?${CACHE_TAG}`,
  `./assets/music/a2_velvet_b3_soul.mp3?${CACHE_TAG}`,
  `./assets/music/ambience/pub_ally_pally.mp3?${CACHE_TAG}`,
  `./assets/music/ambience/pub_boozer.mp3?${CACHE_TAG}`,
  `./assets/music/ambience/pub_league.mp3?${CACHE_TAG}`,
  `./assets/music/ambience/pub_sunday.mp3?${CACHE_TAG}`,
  `./assets/music/b1_sunday_acoustic.mp3?${CACHE_TAG}`,
  `./assets/music/b2_mile_end_twotone.mp3?${CACHE_TAG}`,
  `./assets/music/c1_velvet_80s_juke.mp3?${CACHE_TAG}`,
  `./assets/music/c2_ally_pally_walkon.mp3?${CACHE_TAG}`,
];

async function pool(list, job) {
  const queue = list.slice();
  let failure;
  async function next() {
    while (!failure&&queue.length) {
      try{await job(queue.shift());}catch(error){failure=error;}
    }
  }
  await Promise.all(Array.from({length:5}, next));
  if(failure)throw failure;
}

// Read a take once. The cache and the player receive the bytes we
// actually hashed, without holding open a second branch of the stream.
async function verifiedBytes(response,expected){
  if(!response?.ok||!expected)return null;
  const bytes=await response.arrayBuffer();
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
  const hex=Array.from(hash,n=>n.toString(16).padStart(2,'0')).join('');
  return hex===expected?bytes:null;
}
function buffered(response,body){
  const result=new Response(body,{status:response.status,statusText:response.statusText,headers:response.headers});
  // fetch already decompressed the body. Wire lengths may no longer match.
  for(const name of ['content-encoding','content-length','transfer-encoding'])result.headers.delete(name);
  return result;
}
// A brief edge failure should not cost a whole installation. Retry only
// the affected request, once. Honour backoff longer than 2s by deferring.
async function download(url){
  let response;
  try{
    response=await fetch(url,{cache:'no-cache'});
    if(![408,429,500,502,503,504].includes(response.status))return response;
  }catch(error){
    if(self.navigator?.onLine===false)throw error;
  }
  const hint=response?.headers.get('retry-after');
  const delay=hint?Number(hint)*1000:600;
  if(!Number.isFinite(delay)||delay>2000)return response;
  await new Promise(resolve=>setTimeout(resolve,Math.max(delay,250)));
  return fetch(url,{cache:'reload'});
}
async function put(cache,url,digest,prior){
  const expected=digest||coreHashes[url.slice(2).split('?')[0]];
  // A cache hit from a previous release is just a candidate. An exact
  // match avoids downloading the same artwork and music on every update.
  if(prior&&expected){
    const saved=await prior.match(url,{ignoreSearch:true});
    const bytes=await verifiedBytes(saved,expected);
    if(bytes)return cache.put(url,buffered(saved,bytes));
  }
  const response=await download(url);
  if(!response.ok||response.redirected)throw new Error('Missing game file '+url);
  const type=response.headers.get('content-type')||'';
  if(type.includes('text/html')&&!url.endsWith('.html'))throw new Error('Invalid game file '+url);
  if(expected){
    const bytes=await verifiedBytes(response,expected);
    if(!bytes)throw new Error('Incomplete game file '+url);
    return cache.put(url,buffered(response,bytes));
  }
  if(url.endsWith('.html')||url.includes('.mjs?')){
    const code=await response.text();
    const wrong=[...code.matchAll(/\.(?:mjs|css|webp|mp3)\?(v=\d+)/g)].some(m=>m[1]!==CACHE_TAG);
    if(wrong||url.endsWith('.html')&&!code.includes('src/main.mjs?'+CACHE_TAG+'"'))throw new Error('Inconsistent game version '+url);
    return cache.put(url,buffered(response,code));
  }
  await cache.put(url,response);
}
const directory='./assets/trev_voice/';
const voiceUrl=id=>directory+id+'.mp3?'+CACHE_TAG;
async function voiceBank(cache){
  return (await cache.match('./assets/voice-digests.json')).json();
}
async function olderKeys(){
  const version=key=>Number(key.slice(prefix.length+1));
  const keys=(await caches.keys()).filter(key=>key.startsWith(prefix+'v')&&version(key)<version(CACHE_NAME));
  return keys.sort((a,b)=>version(b)-version(a));
}
async function keepDownloads(cache,keys){
  if(!keys.length)return;
  const bank=await voiceBank(cache);
  const carried=new Set();
  for(const key of keys){
    const old=await caches.open(key);
    const files=(await old.keys()).map(r=>new URL(r.url)).filter(url=>url.href.startsWith(new URL(directory,scope).href));
    const ids=new Set(files.map(url=>url.pathname.split('/').pop().replace(/\.mp3$/,'')));
    // Only migrate opted-in or played files. Download a replacement
    // when an earlier recording with the same name has different bytes.
    const before=await old.match('./assets/voice-digests.json')||await old.match('./assets/trev_voice/manifest.json');
    const oldData=before?await before.json().catch(()=>null):null;
    const required=Object.keys(oldData?.clips||oldData||{}).filter(id=>Object.hasOwn(bank,id));
    const full=required.length>0&&required.every(id=>ids.has(id));
    const keep=Object.keys(bank).filter(id=>(full||ids.has(id))&&!carried.has(id));
    await pool(keep,async id=>{
      const url=voiceUrl(id);
      const prior=await old.match(url,{ignoreSearch:true});
      const bytes=await verifiedBytes(prior,bank[id]);
      if(bytes)await cache.put(url,buffered(prior,bytes));
      else await put(cache,url,bank[id]);
      carried.add(id);
    });
  }
}
// A republish with an unchanged version must never start writing into the
// running worker's cache. Old incomplete generations may be retried.
async function checkTarget(){
  const active=self.registration.active;
  if(!active||!(await caches.keys()).includes(CACHE_NAME))return;
  const tag=await new Promise(resolve=>{
    const channel=new MessageChannel();
    const timer=setTimeout(()=>{channel.port1.close();resolve(null);},3000);
    channel.port1.onmessage=({data})=>{clearTimeout(timer);channel.port1.close();resolve(data);};
    active.postMessage('version',[channel.port2]);
  });
  if(!tag||tag===CACHE_TAG)throw new Error('Use a new game version');
}
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    await checkTarget();
    const cache=await caches.open(CACHE_NAME);
    try{
      const keys=await olderKeys();
      const prior=keys.length?await caches.open(keys[0]):null;
      await pool(CORE_PRECACHE_URLS,url=>put(cache,url,null,prior));
      await keepDownloads(cache,keys);
    }catch(error){
      // The pool has drained. Incomplete releases must not be mistaken
      // for installed games by the next upgrade.
      await caches.delete(CACHE_NAME);
      throw error;
    }
    await self.skipWaiting();
  })());
});
// Keep one previous release for open matches. Release its storage when
// a single current document checks in. Leave future installs alone.
async function retire(currentId){
  const previous=await olderKeys();
  if(!previous.length)return;
  const tabs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  if(tabs.some(tab=>tab.id!==currentId&&tab.url.startsWith(scope.href)))previous.shift();
  await Promise.all(previous.map(key=>caches.delete(key)));
}
self.addEventListener('activate',event=>{
  event.waitUntil(retire().then(()=>self.clients.claim()));
});

let downloading=null;
async function status(cache,download,report,repair=false) {
  // A registration can survive the loss of cached game files. Recover
  // only missing files on request, with the same checks as an install.
  const existing=new Set((await cache.keys()).map(r=>r.url));
  const missing=CORE_PRECACHE_URLS.filter(url=>!existing.has(new URL(url,scope).href));
  if(missing.length){
    if(!repair)return report({state:'incomplete'});
    await pool(missing,url=>put(cache,url));
    return status(cache,false,report);
  }
  const bank=await voiceBank(cache);
  const list=Object.keys(bank);
  const remaining=list.filter(id=>!existing.has(new URL(voiceUrl(id),scope).href));
  const total=list.length;
  let saved=total-remaining.length;
  if(download&&remaining.length){
    if(!downloading){
      downloading=pool(remaining,async id=>{
        try{await put(cache,voiceUrl(id),bank[id]);saved++;}
        catch{/* Misses are counted after the batch and can be retried. */}
        if(saved%14===0)report({state:'progress',saved,total});
      }).finally(()=>{downloading=null;});
    }
    await downloading;
    return status(cache,false,report);
  }
  report({state:'ready',saved,total});
}
self.addEventListener('message',event=>{
  if(event.data==='running:'+CACHE_TAG&&event.source?.id){
    event.waitUntil(retire(event.source.id));
    return;
  }
  if(event.data==='version'&&event.ports[0]){
    event.ports[0].postMessage(CACHE_TAG);
    return;
  }
  if(!['voice-status','keep-voices','repair-game'].includes(event.data)||!event.ports[0])return;
  const report=data=>event.ports[0].postMessage(data);
  event.waitUntil(caches.open(CACHE_NAME)
    .then(cache=>status(cache,event.data==='keep-voices',report,event.data==='repair-game'))
    .catch(()=>report({state:'unavailable'})));
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||!req.url.startsWith(scope.href)||req.headers.has('range'))return;
  const url=new URL(req.url);
  const local=url.pathname.slice(scope.pathname.length);
  const navigate=['','index.html','oche_light.html'].includes(local);
  if(!navigate&&!/^(assets\/|src\/|vendor\/|manifest\.webmanifest$)/.test(local))return;
  event.respondWith((async()=>{
    const tag=url.searchParams.get('v');
    if(!navigate&&tag&&tag!==CACHE_TAG.slice(2)){
      // A page already at the board must not receive the next release's
      // code under its old URL. An old voice is usable only by its digest.
      if(!/^\d+$/.test(tag)||Number(tag)>Number(CACHE_TAG.slice(2)))return fetch(req);
      const cacheName=prefix+'v'+tag;
      const old=await caches.match(req,{cacheName});
      if(old)return old;
      const id=/^assets\/trev_voice\/([\w-]+)\.mp3$/.exec(local)?.[1];
      if(id){
        const bank=await caches.match(new URL('assets/voice-digests.json',scope),{cacheName});
        const expected=bank&&(await bank.json())[id];
        if(expected){
          const response=await fetch(req);
          const bytes=await verifiedBytes(response,expected);
          if(bytes)return buffered(response,bytes);
        }
      }
      return new Response('',{status:409});
    }
    const cache=await caches.open(CACHE_NAME);
    // An HTML document belongs to its matching modules and assets.
    const cached=await cache.match(navigate?'./'+(local||'index.html'):req);
    if(cached)return cached;
    try{
      const response=await fetch(req);
      if(response.ok&&!response.redirected&&url.searchParams.get('v')===CACHE_TAG.slice(2)){
        const voice=/^assets\/trev_voice\/([\w-]+)\.mp3$/.exec(local);
        if(voice||coreHashes[local]){
          const expected=voice?(await voiceBank(cache))[voice[1]]:coreHashes[local];
          if(!expected)return response;
          const bytes=await verifiedBytes(response,expected);
          if(!bytes)return new Response('',{status:502});
          try{await cache.put(req,buffered(response,bytes));}catch{/* playback still works when storage is full */}
          return buffered(response,bytes);
        }
        try{await cache.put(req,response.clone());}catch{/* quota reached */}
      }
      return response;
    }catch{
      return await cache.match(req,{ignoreSearch:true})||new Response('',{status:504});
    }
  })());
});
