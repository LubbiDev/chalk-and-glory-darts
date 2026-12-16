// Install complete game versions. An interrupted release must never replace
// a working copy. Isolate caches by path for shared static-hosting origins.
const CACHE_VERSION = 'v160';
const CACHE_TAG = 'v=160';
const scope = new URL(self.registration.scope);
const prefix = 'chalk-glory:'+scope.pathname+':';
const CACHE_NAME = prefix+CACHE_VERSION;

// Publishing adds hashes of the final files. A raw checkout also runs
// directly and checks versioned imports without requiring a build.
const coreHashes={"assets/analysis.css":"3ae61ba66ee8914217b5924339d8acad1cdf5459d42a25b53a5adfe64533fe8e","assets/apple-touch-icon.png":"11cb023d7e3989ad3aa86b3322047af12fed2cbabc1ab687942dc96362c695c6","assets/broadcast.css":"60ba5af7bb31fee965454e5fbad06cdabb420c3633237deee88dad2ee149b3f6","assets/cabinet.css":"bb871f3c385a17a942902a58e0c81466ccb32170511e31b957ec2730f10353c3","assets/calendar.css":"b094c7f16723e92e4f4288079d05008425c038e9e0fd6e1a7c28d47e7da99b11","assets/case.css":"3617a92c8716eeb7b70f2f13ea4ee5e12bc05972db954c6436c42414b3c155c7","assets/cast/bev_hype.webp":"d068afc2ec6009257ad196dac24efe01503c76cf1c8258d4055d59f9c9445289","assets/cast/bev_neutral.webp":"fb6cbc3eb7306f7f82e69a7cc9d13ef072e25db6dbfcfacd14db8e6550616d9f","assets/cast/bev_proud.webp":"91ce1ec12dff7b7280d76a1617d41630cf9f526e99280bc1dd6ec0cd2a1d27e3","assets/cast/bev_tease.webp":"b6f7956297a4724b9bdfae5de827cb72857e19cc0f74c16d96fbf1e9672596ae","assets/cast/kev_hype.webp":"088771932b9dd2622702839f71d35e63d9292b3bcc17e4c741c044ea885c8c21","assets/cast/kev_neutral.webp":"576e8f7879f6ab7ade48ab583382c1e0697575dfe664218d13c6d4fc754671ba","assets/cast/kev_proud.webp":"ed80e03dbb78b1ecc8c666a86d93175df86cc076558ef927450df22b3611326d","assets/cast/kev_tease.webp":"f3b96c95fa4c03debefc85bfbd78c2ae5174265b4dc067b35f082e3014323507","assets/cast/trev_hype.webp":"f605f9075637e92bb3823f27e2b2d9d19083030af9ac99e6347185e379184900","assets/cast/trev_neutral.webp":"41342e331f8482b9a0f27154c19339ec729e78304ddffe4dc80109693935942b","assets/cast/trev_proud.webp":"4f4c280523b6953f92bf8635798cbd25823bd881eab92279f2fbef91701b3919","assets/cast/trev_tease.webp":"415ff9db7a2322cd7b9ed0561b436666f46ace35bb35f4e0ecfcfcb909ba5195","assets/chalk-duel.css":"0b6a8b51c4eae2ce570b7f834432e28c41822bc0be434b5b1001f3efd968ab3b","assets/checks.css":"6e9a066f5b780cb85699742eb77dbbe562e271c0706b905da2b4274f45a53501","assets/club.css":"ff6e1d18f95333add78f1b826b755d7bab1037e9b6247be519a516a31f35999d","assets/coach.css":"64ec4ca09f07fa80d16e733514f54ba5ccd23032924cc33bc2009c4707559867","assets/coaching/three-throws.mp4":"797026167b73be7213078afe6d45c24be74d8f6d5b39f5d4b45e78868e4d3e1e","assets/commentary.css":"e54bfd8962d42e695066b6f13417d8592250cff5536303d7b2eee19ac246bf12","assets/drill-phone.css":"e60c55a30f71ef5be5c678cea5dc0f4986b8de3f2bc68b092a5cca952f74011f","assets/exhibition/ada.webp":"f83730271d0f26ef2a292df3762c713c85b3eb8d8b29e8c744142994c91f99b1","assets/exhibition/alf.webp":"501456a9c41ea4a96eb643335ad664e5a5f1e1433b0d576fa64585b1a3e18153","assets/exhibition/basil.webp":"6fe67276f9bc28bbdb1aba12d7125e5abe6a62c9dd3c7bb0345884e19c8cd722","assets/exhibition/brock.webp":"c1a85343f83fa7b4dd1c73a5fda076010f802bc2977c24f8d843c5785390c81b","assets/exhibition/chip.webp":"8b1c5be14de33c2553f7491b0204d95f0d4fa0c49fe5faae109272a07477605d","assets/exhibition/dino.webp":"0306ea004fcd2ce2c81fd4d12a30e8f7ca2c21b1040d580704098081391e43c2","assets/exhibition/dot.webp":"6e6d5465d126cd81f2e6813a507188de8ad13e9f90a0b4b662ecba6d4305c96b","assets/exhibition/eli.webp":"bd61dd59e43f5675b7da1331c4857a32ebcb488bf3dc2534408461897d43d194","assets/exhibition/ezra.webp":"299db7f783e6b81a32c05f41cca142d65dc6057ba81d78e5cc58c7402822c831","assets/exhibition/flash.webp":"720d8c6367ef3c5de657a1e5882dca98dc42645ce073c9f09f3db9661402bffc","assets/exhibition/flo.webp":"d7c347387c260ebc25107a574061cc805712b815836be4ac9283896a721b2ae0","assets/exhibition/frank.webp":"a48091bc67694e93a03e22f27c277ae037fc942d76e9396a7413de4bbae0ccc1","assets/exhibition/gauge.webp":"729bca17f78feb7a0122284b42ed5917cdfb8638a8c7774243e3e51a861210bd","assets/exhibition/gus.webp":"359a1efb4478afcdc119d5b2523757b5be3ffe8cdc1e986445f7df06d4426ccb","assets/exhibition/ice.webp":"d56be82461c65f601d74cba7c62d57171e666b3e3be4654244fa7310e6887bd6","assets/exhibition/ida.webp":"6dabfa58f328ceea06f3f8bfec1ab39e9bdd203ede252b6c94d62e780bb65877","assets/exhibition/ivy.webp":"66d1e82377e2f177ddb88f6580e1d039425ae663eb46c87d3c0d6b366401816e","assets/exhibition/joy.webp":"08e2c08123bfaa0a7b5320c616df12d0f68794a0bd10b13bc844a162d13d6d59","assets/exhibition/kit.webp":"2230240bc69dc4a01d211dd692f272ccd5b0e12e8a1372845f899e8892f9b023","assets/exhibition/len.webp":"05a2c3314de4998ddb4080fe7b61b668e3f0704e49379120cb8090f7191990cc","assets/exhibition/lex.webp":"ae607175f174ee06aeb26a289e536fcbf0ebb920029e8f3debf96c4b195ef850","assets/exhibition/marge.webp":"f915c67f1fb0a87b3defa9fc80989b2e7197a408fc475983ea60246ccf7be9b6","assets/exhibition/mo.webp":"2236c6f17feb0ca1803570466894726564d4c741ff0a6f027b776e3cf38c21c5","assets/exhibition/nell.webp":"982fc4dbe161fed229e4fd2200db8a958e014eb126ace62920d5b5228e278205","assets/exhibition/nora.webp":"5d19a870a48eec0aab7023e1f5c19af8c1d5bf849632240ec8e8210d7d170a12","assets/exhibition/pat.webp":"f1c9650cc65e0f577443f0caf1f46e8d13affeb9762ce55f1aae9d83dd677f44","assets/exhibition/pearl.webp":"9c3777af8f98a115cc0b5996107256a00ed173a2b7ca7f113319cb5596a92c3f","assets/exhibition/pip.webp":"682cc0c3fd83aaca32a3947a74a78addf0354205dbeb776d4382425f1ccfdbd0","assets/exhibition/raf.webp":"d7e1ab59428dd00341c22054baf72103a37b5c5a5ecce535b807b0e511609607","assets/exhibition/reg.webp":"f55299f6d49f0215f51fc987c80fcc084cad818489c0831ba3cf846bb757648b","assets/exhibition/remy.webp":"7b59fc6db68f88eb86abdd6a42c53a9be5a5cd54f6a2a4ce6d1873712c2c3808","assets/exhibition/rhea.webp":"109632f4d68f8c9d519b909033abf94574701ad060a4ea705bf762b91963e443","assets/exhibition/riff.webp":"39ef4ab0f36901f9eaeabbdbffdee54000a42f4667dbc53a8ae7c2a158c122c2","assets/exhibition/rory.webp":"af49561e89230d6291b0afba05220d70f3eb1add4e4a56fb79920dd61b5ab947","assets/exhibition/sal.webp":"57e7f2d4f1114019675c05dad5dca41916f54683326aaa9d3fbcf94f34f6a6a9","assets/exhibition/sid.webp":"368ab6806e5dc9ded7e0e89550edb113bba013de8cd2c1ca68a9778a9fc801d9","assets/exhibition/silk.webp":"eab647766d327abf2f4f474b155589304905d90bb30313981bfdf8383be08d7c","assets/exhibition/stan.webp":"d2a00ae0ec951a68a0d1b14fdef5bc87b80edc79b4fa71e59d2472dcf7af6eb5","assets/exhibition/tess.webp":"2ec6d14ecce0067e7c761ab1df2529f8d28bc431067b7ad5441baf8ac460096f","assets/exhibition/vera.webp":"ad5e0486ef6377ff0690a35b4e15a30d60712dd9b08a1b52732544eb6bb262aa","assets/exhibition/vito.webp":"a48a89c6cbf901304ba3a6e216b43c35bdc8bf58df2811de6649283f958544ea","assets/exhibition/zap.webp":"1836b077c2574868116d295353d5f86ad8017f94898873b4ad23ec81eba22d1a","assets/favicon.svg":"e26715a989a50206b8c28c0581577c686ebc8355cf0f09d86701a124dcba4798","assets/film-room.css":"acd9d8cc0f36501fcd15c707bb5634b635251a2e0472506f7bc2655b6a9fdbf7","assets/finish-class.css":"efc0ba88b0a53665c0d52a64d8c7f726ac9cd18e76bd38a87b17fe701af698b9","assets/finish.css":"b2b852d629790921c0a8c705091c505d1fa80d65d919efe0b16ef2d02d91f293","assets/first-visit.css":"eb05c76b77f671085dfa4de4723faccd812c48c30d9f36aea4f1435aa866fb96","assets/foyer.css":"78eaec30151896ee068dcbf393909d26739d16ad74088980b6ab43ef49a9ea59","assets/gear.css":"054f645d31111bb2477da1379793073b06cfa286443117fe61fbc1c08b443ec6","assets/hold.css":"3d7fc05f93e3db74b9b9b9683306591f4fecda59edc4fe1e31cceb09dc3a5ca8","assets/home-board.css":"f06d5b3444e90dc8d95d56606bf7e396fa07ef9ad852f3ad45bf6044672dd6c7","assets/home-spot.css":"d72d14a036752714c0dbd89252267632491fd165b7327e8c78a1a6e2db15bb8e","assets/icon-192.png":"96a6f19c7c75d4eff08854aa49740e251ad110b52111ee9d1b3631eda122d043","assets/icon-512.png":"0a1f555788278afee5da29964116f9c3b8b749d11ddf1c7bdc3dfe4d7203f68c","assets/lie.css":"a300d8b57f0a07e7793ff81347b569dd3fea35ada5fa6acc782e7c65374549a1","assets/locker.css":"98d2740908ea689c0a9796e8008d97af3be655bd0a52026be871482680e47b8a","assets/match.css":"d440aa76ec5cea6e5db507c3dcfeb75cc990afb0e32a5840bd244f75412b1f55","assets/matchroom.css":"efe0da751e67293179884cc8f2a0682c7b28046bac2174f65048ae4dd81a168e","assets/matchroom/anton.woff2":"d0fa07ff63dd60cbc0e2f58e29c802dca2a5ae0276c999f59c6111ab7bbaec3b","assets/matchroom/arena.webp":"45ab1d864d1e5fde2bd5305b345297022986b5bd160d10034c9f7dc66530037b","assets/matchroom/ballroom.webp":"64088942b784e5b7c4b23e38750d480f2abd8b307d4fc39ea10af3cfe7a66d75","assets/matchroom/barlow-condensed.woff2":"3787a5a419171630e6890cfa47c4da067474d005cd0ff8dc11ec090fdc3ee2b8","assets/matchroom/blackpool.webp":"f5ce47fe14b554c22099afcee5d2ecc33ef62c86e963ac3580a9fc3db7ea8bd0","assets/matchroom/boards.webp":"b8265c2e5388ea5014eab086a49e621dbf8abebf37305ae3532d79525c5d2852","assets/matchroom/booth/gallery.webp":"358ce84c73eda9726e531adc0697a63e8a2617605749ae4493f8879c83f0d215","assets/matchroom/booth/pair.webp":"77c59b18b76d6bf70c6e4136b96aa9c39466b0298a2e0b22e196e1e087cb2faa","assets/matchroom/case.webp":"42cded46b4772c623130321386cb60faa0695c62b1bb3b6e64ca0139c61acb2a","assets/matchroom/caveat.woff2":"891951df5e8b5b0f0bc760d31375405e795c666b5add70437de12d4a6482b33f","assets/matchroom/club.webp":"a77ad27539b57542e7941703a8d6fc98c18ecc1c0261b839ab5fb15c0269d734","assets/matchroom/coast.webp":"69917fd510a4fa1b1c0c98a361705d9624267f03bf809b02e2ea204e88bab9aa","assets/matchroom/copper.webp":"804cfa7bd00580958f4792f366bbe6dbdbae85a2aa46e9b5f9a75abb8790a0ad","assets/matchroom/entrance.webp":"b21c88271dff77161f92ffd105cee1329ca17f78a9dbc141d59cc9e931a70139","assets/matchroom/europe.webp":"a821110403d96275bca4285c9f6d4a792a8822f8089132fbb343c87867ebb498","assets/matchroom/film-comeback.webp":"9beb5f63ac6834af86c728f10a72a55494b8a3d743c9f6b05faf96f31b443c9b","assets/matchroom/film-nine.webp":"b498c12a1465762c5f5819fc8565fec677d8ec5be9fbf69802abe44d7b03b355","assets/matchroom/film-wire.webp":"74e9de25f9c576fdfaf7504f4c194c21144962b48b376005fdac0f72b2efa6ae","assets/matchroom/flight.webp":"49b13d29dd1a9afe21f219f11a9e45207669c7e8bc8bc364b1d489ca56535c8b","assets/matchroom/fraunces.woff2":"0c1f61f79bbc1ee1676e9e84cc062066b4ec64ed48d29b9a18526da5aeab245b","assets/matchroom/gallery.webp":"71a97bf3f34f7e8352219e656c01fae16bfac2c8910ad9ae98c50f4cab437c54","assets/matchroom/grandstand.webp":"c3f71ff826d37419e2db9e6226d1a2244c4e3ed54751c4d1aea7938158ee8403","assets/matchroom/home.webp":"af3232b0b96920df43c63df22931165a92355f639f959f41963f668f69e9cb25","assets/matchroom/honours.webp":"7a5d040ade73a16196148cba2292ccfdfe53a326eaaf85550eeec3702a4a8890","assets/matchroom/jetbrains-mono.woff2":"18be452724bfdc236c074ca94a249a7f41a86752c7d04ab258ce9ed5651f6a7e","assets/matchroom/league.webp":"294f3f14666f9caaf47a325c6244a233d085ad12226be0222afbd21fb1560e35","assets/matchroom/manrope.woff2":"8c2def024c1bf31aacf3624ae3c4d701269b4ec3dc765c04830839f0d36b2d9e","assets/matchroom/marquee.webp":"9c59f241a2a65049d4faad37f348a952af305dab7312279d124cdd0de36aa4ab","assets/matchroom/masters.webp":"31151940e0b3de8e0463e65330c1725b86c6d33fa156f20926dbd9f215044855","assets/matchroom/medals.webp":"79eaf95d3d23521e6fb51791393b78b474583895b472a8ae49b6c9cb2e5e1731","assets/matchroom/palace.webp":"f6c1a4a5dc66cb9b3beedc59297dba40f693a547bdd19aff6cf3109d5a1995fc","assets/matchroom/pavilion.webp":"d1aaf86b47af1480ae881f49b3b6349e31694f583cea5799922a5ecf7a4805ac","assets/matchroom/podium.webp":"31ec83d6d7c06d429b8afbc66f49104a053547a1354b4c464905f0c6f4c836af","assets/matchroom/showtime.webp":"12b35fcacd114b7d35cfeba8784b33e762f0528a9f302c7cec63d709c7073878","assets/matchroom/skytower.webp":"20e6c1f62fa134772da96e6ed4811d20bb7bbb871bfd1f1aaf0d20f73e4d6dd5","assets/matchroom/snug.webp":"0cbd7b3e0150a4f503a31c2c72f3e1cf6b38974c610ff8f1c84bd22e59c51aa0","assets/matchroom/social.webp":"48d913a93e49b600be900942781db40626be8b185d45fabb16d2ff8aacc9e2e8","assets/matchroom/spares.webp":"7b8bba4def9029bae9a3b83cec1e74fc3bd75e7d81fe0eacc8bcbd4d9064043e","assets/matchroom/sunday.webp":"cf84bdc1687d3930e2f05e29637fec28bf2ddce35aa4902309ea9aa3dc7cfb1a","assets/matchroom/terrace.mp3":"e50ca0ae765715dee84100b55895ceddcd77741c32c10610f20b162973c5caf2","assets/matchroom/tokyo.webp":"d2537c74b4660ef8a964fb74d899ad231f63d0fa8f1b3b59b2d505dbbaa7a36a","assets/matchroom/tour.webp":"72ebd2ebab0f5f8c3df1fe632779fe319fa4c66df3dcc58ba50ac00292365be1","assets/matchroom/trophy.webp":"56226ce4c60e86c19db65c62e3cd5553fb6f9296b106c1e679b6c255bf255d4e","assets/matchroom/vegas.webp":"6de02144579811b612cfb068fd56efbbef2f5049c0a91314177149b8a4646b0e","assets/matchroom/walnut.webp":"133237ecea40688500d6b1382f93bd7d236a9a5ed0261d422769215d5256b8ec","assets/music/a1_east_end_rhodes.mp3":"2912fa9f7f01dc644b1b45e42b5ceadef72a69fcd8813eb68a61f1229f219fc8","assets/music/a2_velvet_b3_soul.mp3":"4e90ff6f7d3f2086bda92dfa616ca38792387c8752f8c406e7ea0a5928d2b8cc","assets/music/ambience/crowd.mp3":"f84daa9f8b206b66032ff58776f04cc16e6e8d0a8ce0b5d15d94a9a6af8533ed","assets/music/ambience/pub_ally_pally.mp3":"637f6099e59b4a641dd425fca1232a9d0e1621fb6bd7efa9e636596225c26f46","assets/music/ambience/pub_boozer.mp3":"e9c2d11ea452a4e9652eaa402d817e8d540217fad7f51da9e7dc886fbfc71d7e","assets/music/ambience/pub_league.mp3":"c9cdd95de0fcc8b3ac133bf0dc3eb16b8039e2637c736ccff75ce6d4a16ba859","assets/music/ambience/pub_sunday.mp3":"fe4394c58237ff8f68e60943003638f609739816825b49dddc5834dd97ff1d21","assets/music/b1_sunday_acoustic.mp3":"49742feabd4507a03af8d17d5367850821380fce2f05080f6fced80c02b9414b","assets/music/b2_mile_end_twotone.mp3":"499ddf222c8ec4a66c8b412745cd7b52e24eb65ce5dde4c37e1ed0c66e8152a4","assets/music/c1_velvet_80s_juke.mp3":"6cf0dfc33dbca0ef8c8fcc20a1606b45c206ef0177461dd401c78de6edc0a614","assets/music/c2_ally_pally_walkon.mp3":"b03dba7100ac07583c363bd02fc026c313031e8b5a591d035e47726bbe4f7653","assets/navigation.css":"bc078c5f624b359cffd687889d0f15c3f9a6741cd712892374ec8b2ca9eba308","assets/nights.css":"d7e5917531589f5dd9a77293e7ca25028088096ea08db84b980d9e966b0056f1","assets/oche-view.css":"83f923f2e66347ee780087815f787fc0da92befe9379ef0785e5c1a1b75cb8b3","assets/oche.css":"928521524f30d335e9f302acc9b1fb3fbc4a494c5ef86868bc25a4a253f30de4","assets/pad.css":"fcf7a7a000500d1cfb16f2c3282068294d63067ed6b77e783549f5026dd5c865","assets/play-miss.css":"06c4f376cebf5f4bda6e265ff1f58a5ac2202dade3e597b7af2df18632ce25a1","assets/players.css":"505549f40de9dc94df67c528cccea60fb490387fe61ae4dade2420c362aad77a","assets/players/dot.webp":"9f40902b35cd3b47b31ef70fec7141324dcb648cba99a4cb2f1eb6c2f9216c14","assets/players/lineup-01.webp":"423017db692acf1f3701ff4fd174d22c417d8a20979007b9e6816880023ab19b","assets/players/lineup-02.webp":"2b20920d0221e3fdee0bb499ee6b3931d32e0dd248e67c7fb4796396fbf19356","assets/players/lineup-03.webp":"da12404f5be42b2f2c41758cd16c81bc7cf311b56719784506e7c7a78352f206","assets/players/lineup-04.webp":"8e337f62b8e45864e2a269076fb50890bf768d98b91a0721b1019e3aae725983","assets/players/lineup-05.webp":"da27b488acac6ecc60eeb7f6f0662751306bc7d5900e141126251e0c10e64248","assets/players/lineup-06.webp":"c2e7bc04d93a2729ddd1c461dba06962b360025d35bcccc9605c2a4f376dae06","assets/players/lineup-07.webp":"e3d6217e06279eeb31f18399d2b28b6b77ac0dfcad970a635b3b00299a9f90fa","assets/players/lineup-08.webp":"71747bdd5921de1d5df2f73b1fb94f53e8c33f7b289c02639222e26cdee13e1b","assets/players/lineup-09.webp":"aa2478b37908144b932eb6778a3b5aca0dd12b93e2fd1983e216b300e69c0c5c","assets/players/lineup-10.webp":"41b3141d1efc68ac798bbbc67a699dd265bef2ac25aaf2668af600556553833f","assets/players/lineup-11.webp":"53a0ef4c5cd29fe9a65746b98aa0e365eec921e4f4885102519c1db2442210a0","assets/pocket.css":"7a8b612743a23113e75f6ccce5440faf34994674a4624761cc2c4bdd0bdfda72","assets/range.css":"95cd1aa282596ae4e043328e5430a345b48635122543c276f4cb9668b996efb6","assets/rivals/big_dave.webp":"1f712abceb24cc8a12d5d32bd24edc862fa31ef265deef5c8239294db5357041","assets/rivals/nervy_nigel.webp":"04c1944c2750b55be572bcb3e509783e16ad989eb34ec99b2e1b018d7f0987af","assets/rivals/pub_shark.webp":"7096d8a5679ed48e45ad683a57988684fecb9805b0ffb00dfddcffcd367a8bc0","assets/rivals/steady_eddie.webp":"fe8a913b5c50d09910bd4bb0d0a5fc9a0aee93dce6589920cdd899f3350b5d76","assets/rivals/treble_hunter.webp":"05efdee9ea1db6b493c386043ecbbbd5d48bb528a7c71d07d4e1f13585c67dd4","assets/route-book.css":"e2ac621730b46ddd7f45b8f666f3d90a110026411de2c8385ce8343ed6041c31","assets/scorer.css":"8e3eddaf4db0c5ad49c15a80eb936fedc3b5f36a52ecc8c68e1803ec8603227e","assets/scouting.css":"2cf6910e46094e360f904336520125c353860a60c30fabac606e1676dc1a6def","assets/season.css":"92a790733da93a7dd4345e91b0e5e0b1501e50792edbc0b0602c98c7b4d2bd7a","assets/stance.css":"bdaa30454f02930b7f88a02abca6d89f08d322265232fd338bc31a523752a85e","assets/tour.css":"fe6e01444a15792427b835547a20d039dd943bb3ff3cb6ab251a0d0a3e0b8a86","assets/treble-table.css":"b8b4dcb5627ff8a563eabcbc3dfa3c28a4674f28fc5426c88901fe198d2bbe53","assets/twenty.css":"a290f2260380b8a6d3d01b3ea384e9bcbbff610ec063a023bf7a49b20a65229d","assets/voice-digests.json":"be935a1f3163f8febe1e9a606998dc642c3c8da4ecdc3ea72fac8d4eb439816e","assets/walk.css":"edb2eb179cb7e084b1f368f3d5bd1d629acec563aaa51313e5a3de1521c9bcb2","assets/wire-call.css":"9f1c0c9661d6b12972bdef1e9d806fe63049bf01694be2a0056b13e4414efcf1","manifest.webmanifest":"4addd9637aee13d356aae333cb70faabcde692f2b8e151c06799e7b8e632221e","src/audio/broadcast.mjs":"704581e84dfb8f46cd1f6fd26d27eefd2c0be7d164c2eac8f56a444342701386","src/audio/mix.mjs":"6993520686587371d6b8859db5e802e0bbf1684394f1191e7340b6040a7ae2f1","src/audio/room.mjs":"b2c6cee518f17a039cf254ce84c076986874b3778cb58644cc5773de364f7736","src/audio/voices.mjs":"e8ab9df14b754f0249c469a9a5510a9c9b53cc394486433737f18365d1b7e9f0","src/bots.mjs":"4b953019e27198bd57fc196a86b9b0402301e8d1479e63914bed0b0bf97e6c20","src/engine.mjs":"267f5b7ef9d24ca3912c63f7776097c771bf9cb5ac4dc52198bac6d6add254c8","src/game/academy.mjs":"10a6af700a6db340c1067b1ea0b67dd6459abfdfb4cbbe9899d4daf9f0dba043","src/game/actions.mjs":"2b74dfbf11dcaceb764985f0ee94e7b728611b86024eb49d68295b3864d0089c","src/game/black-white.mjs":"368ade5d6411adc927efc96776eb3997e40291d324da2681de15d03ca47b3343","src/game/board-advice.mjs":"7b1f48323184bd111a6be492758ca852a8326dde3b1ef59a159c88eb9b580fbe","src/game/board-handoff.mjs":"b77637313fddf4bbaf3e77ff5f686b05e96f1493a213f4acb63459a32dbafe09","src/game/board-routines.mjs":"bcaf0deca743c7011488842b9a1a23324a234b489d7853823983bbaca0c975bc","src/game/board-tracker.mjs":"a7c2f005170c76873615e7a2b486670716d432c47d96d59396a4f23a932201f1","src/game/calls.mjs":"97d6f9b5c7aa147841491b46b2340c5b0acc6998df4a72d84cc63092ed728343","src/game/campaign.mjs":"6984c81dcb65958a7b1bcff1df829caf2d02809db0f058d5ac51a95295506571","src/game/chalk-duel.mjs":"81534c8eb3c41ee5da32bc5daf9f3e2ca563f1aed4d2d68a5372e2db5d9fe46a","src/game/chase.mjs":"0efdda8911c5d6aab0eeae106f2864eb5661a81e684d220c051c3ac369a516a2","src/game/circuit.mjs":"5faa8ad2e398a6445e07d4c63ec3cb462a5638275a752f6635f7ac4d684a2b13","src/game/closing-beds.mjs":"eae1294e0c1529c06d7abdb6cfef27b1232b62d3fc955e1c754f6fb4a51b74b2","src/game/coach-routines.mjs":"85d41f6a6361bdcbcfd839d6b7f12983478e93b209c4108f66afd1b8c0460b0d","src/game/coach-tape.mjs":"69cc1d490fa3f04ed451c5245d53f841e0ed9f9706af4107aaacf434598f4d6b","src/game/comeback.mjs":"2f6f3579ad94dc62ba38662d2ce89edb767709f1648bab7c427513bfa5a48390","src/game/commentary.mjs":"e256bbd4f9278ea6b5aa0af8d6fb6fd91ec5072af10118dc2b21f12d4366d753","src/game/config.mjs":"21b97870c84a20823ca253520c59a7b6367c6d352f2ee09636223c732494cb68","src/game/delivery.mjs":"0c39c50ec2988b55ff76ea16a44018a0f53c9ec6259b5e9d2e0ae91d642b1409","src/game/draws.mjs":"52636d2f08857393b35c8d325013edc1308f8581434c45da250aca1faa110025","src/game/drill-book.mjs":"28f0c2dda2e21c76fce197e47d00d31a12e07c611cc08028d7e3cc04fdeba6b9","src/game/drill-checkout.mjs":"4812669b0ba69b936f4403ba3efe8b5da17fc8522dd8d33e60ffec874f707e9b","src/game/drill-clock.mjs":"c3e8be7ee0ae4adbb6605e6bf4d9dba044f5739b2637e0439a25c42b7b3e8ab9","src/game/drill-courses.mjs":"ce6b87c454e65122c163a3b6e56f1bf9b4676a87510f8d3674bbc3a1cbf23512","src/game/drill-doubles.mjs":"97f322294b2c131e202f9f6870ed10f492b44dfdc6f3a8b94a732af777ac2e78","src/game/drill-events.mjs":"14eff509a1dc3913486635358c22b8c35e8c7037ebaa72a0ebfe29bc751e3c6c","src/game/drill-finish.mjs":"b684e5008a7624c5fd6a96a5eb45ef8e1c202bcc461af1d906b100f661965c20","src/game/drill-grid.mjs":"8ff0070044a2786dc6f75630f51612edff85f3219ec6bba7822e629e002eb207","src/game/drill-library.mjs":"4b6299bc0449e8155ecbfa9db378851565a4f2ef4a5b73c2744530234997052b","src/game/drill-metrics.mjs":"e184d29dca98bba12696899fdf46e3b79c5452468d4c61dbd2020b3c6b0321dd","src/game/drill-partner.mjs":"7ce347161e8a62facb53bc977e527f319a2debf389562c9bc0399ce4471f44df","src/game/drill-routes.mjs":"022e385287c547c01790d6b1c98d4e9317dc248afb2bda8a367b6f99ee216b89","src/game/drill-save.mjs":"420b210afb8af70b104df703363fc59a58c4e8c42fa517bf0b11e2d4faf3f62f","src/game/drill-scoring.mjs":"30e09b980077d436f8ab35ae30d55ebd09b3fb3f2bf8b894bb3c177c6a20d147","src/game/drill-session.mjs":"8125349991cbe310f3fec4267900be591c40576a54397e5c5a52b1b8db638f64","src/game/entry.mjs":"75e643eee23eed197e1293068788d66bed5e0a68167da946fba45172b30f3abe","src/game/exhibition.mjs":"4c81648d4ddfc1c44d97d259ce60f2f870833ae2e0db631ec46a162bb1af25a5","src/game/festival.mjs":"456a1f18b1dcd6600c44127c5ba671a748062f3e487370e8ae0ee84132e7a185","src/game/field.mjs":"fc8b715952bd61ac7bd2182e6bc749ee5b67d9799cc816ec0ab0b5c720ea7999","src/game/film-geometry.mjs":"4dbebb44b6ba99acc8d1b06d72fd551e8a1bdbc5d4e8cf5895c21d4e195e8f78","src/game/film.mjs":"4fce2051b43d6ed0ea03689ca43a5de1a84138c4fc8f445f6077077e5c0723f4","src/game/finish-course.mjs":"9260386c03d02c7674fe634144a36d3d971c3dd485b24b25533ae47bd6f4e318","src/game/finish-progress.mjs":"1b9443d0a086bf12b25895d002e49585a1e79443c674fbf313351c233e2fe73c","src/game/first-visit.mjs":"c450a809dff58c3948be92c77976ff13f837722f7bdc7061229071c87edd56ed","src/game/footwork.mjs":"ed1a746ffa2f7dc8a9e18c48441830dc1e97c1de793e233479e7018489d53617","src/game/form-book.mjs":"cded596ae89e8df9f83966789eb03095d3afd64eac71352a7f970594db4d19ed","src/game/free-throw.mjs":"666e8e1749e51406c769295928989debeef2395dbf2e3b72c7fc69a35b5112c9","src/game/gestures.mjs":"60b94602a12eebe4ed302e4587facf14c61e613c6920da6bddfc8e8e0a4ba7a1","src/game/grouping.mjs":"4efd7792e536f8fd91acfa2ca5ee2a5717cd4485190aa4b70f86518baee8fdcf","src/game/hold.mjs":"7deb7ad9c93000163edbf5e8f65abbdfe8aad21f7470daef38e9c891b81e9626","src/game/home-bot.mjs":"132e3a40d2e0b957960667de7e3edd684b8cf197aea7b7e81e976f262c2f1cc5","src/game/home-mark.mjs":"6ba98f7bb09f0a961fc5cc9209157501a58679d5371dc62ff0f107e1dfe262a5","src/game/home-save.mjs":"caba83fd381783fbf1a7817279959bd03c9e7e65a6b12cccd2e52326bd4c88a2","src/game/houses.mjs":"bd16312e926793800046f567db668ca230d1caeb498f121fd88d846788218ec0","src/game/interval.mjs":"6b2ce227266eae3213f81018d1b5c3f7e50dbbefc4bcfd2601a6ada3ef6586ae","src/game/last-dart.mjs":"6354d228825818ac33331e667ecc596b04038234efb8159081283508388f6b76","src/game/lessons.mjs":"52e105902dca8612abb0aa5883f7fc7896acf37554854fca145daea365108b31","src/game/lie.mjs":"674e261fb4549acbb9fcce54bdcb35cd89e9afd67dac2317212b0f9634f1cd20","src/game/lingo.mjs":"9234fdef2d4e3fe571f212e5fc57ddfe16d95c43a2e2ec47530d60244ac6ccb6","src/game/locker.mjs":"46448f1a44703fc2f0451bf24450a91ad93f23450c76a955f1673fa6e689b427","src/game/markers.mjs":"652a21876acad3c157caa5059aee92acd5e57a1c2c4d86fe0144cb3e1428feea","src/game/mastery.mjs":"2aeb67cce4fbba3a69c0803141de427c0c051e3415bd516bcd24ed78f63e02f1","src/game/match-routine.mjs":"ebcd4a8a9af42ce7dbb8b51c57d58f2f263497d811128a7ed00d2a3867f76b92","src/game/nearest.mjs":"1b38dc1a0e4d8e3018ada9ffe6c83a9d090b6dfe6f89f0e47c70bbb4db84e623","src/game/orders.mjs":"5f427619e613ca938d1b4a1ec00d0251c21cebf1f82307c7d55db51cba814df4","src/game/pad-input.mjs":"2073f80a4a18f32df529cb0df6a363b47822cc21e4f227790bea951d06ee980e","src/game/perfect.mjs":"308ee072fae77b7f85d323f8e1101533f8dab9a315c696981220224f01eca135","src/game/physical.mjs":"554d40b2a5d314d7f8b518bdbb27057b6e8f832ab0013512395b87f66d4f3d7b","src/game/placement.mjs":"3a0e58068c71b7fb4b294119f2413df4c5b0dc4b5582ec84fe26b62875a9bc3a","src/game/play-miss.mjs":"10e1284e669e588545f91ad9f6143455d869099861af5f3f30ac480b61eadb16","src/game/practice-book.mjs":"77dbad2959c0dc495930f48ccaa7798eaf67fed400a089e4eb37386467e4477a","src/game/pressure-lines.mjs":"12ffc5d801b3ea0f7899d3562fdf10fd5d1f96aa3e37def7570bce736a08b43f","src/game/pressure.mjs":"c756f0d052f9d67ddfcbef6a433968ef7842628ae50f623a21f634706bd36c5b","src/game/programme.mjs":"808ec6fac3b46d1ff19fa97929cff199c0669a1a1b7b876617f724875d8b6a88","src/game/race.mjs":"501a8a2d7c66a3363160c766c8c513ce7d31b13a264538afefacc3877dc86448","src/game/range.mjs":"8687c41379df3eb04fd95e53233cddfa188c6d8f397fe0d6744fc85169d2f5f5","src/game/review.mjs":"126261553c2a901d7c65337c9d9b40c0d1b11ac192b04d3e37e757ea0bf022e2","src/game/rim-lessons.mjs":"ec16d9ba952f446872903bac143df27cb28ba9948d9af0e08907a8e5003df4b5","src/game/rim-rounds.mjs":"1c357baded8d2fce4ce92df4ccb07af3fcd56608a3326e25275e4520a0593955","src/game/rival-kit.mjs":"30acaa97ce04d384d56d3065cacc3d7a0b68249a15be9d283043cfe6eef40b61","src/game/rivalry.mjs":"ed6426fada1f5ccf8615042e693aa9fe2f4bc7484734d66a1bb6db870b53e85d","src/game/route-book.mjs":"f2391bf3aa19cec643b8247bab40e73876430cb36795880e9b5a4965aead2b10","src/game/route-guide.mjs":"e2773dd7d198562aee331540b09a19eb9546659588c49c46e17fe7f2dfc1ff6b","src/game/routine.mjs":"ddeebb70c46a9e84d29ce43d5b6dfb3379abe447613f2416ff7582bcfe7d9008","src/game/same-double.mjs":"600b9cc6a874702d18fa25b1ae000f7b187e0e18ef979078880ca0f2a08db096","src/game/scorecard.mjs":"c71be53587ceb0ef6084f1527b4334dddd7be44c44f1d0aac292e84b0c5affc0","src/game/scouts.mjs":"51d7d0384d8a8c17c86e2a5056bb398b9204f0305e0a694f6ccf68a387469d61","src/game/season.mjs":"b1f8b60e54663d3365ac5882006bcab937bd36240231226ea9f3acb9b07dfde6","src/game/splits.mjs":"511fa1b89415f98b11c0f00d2d283e385e7b99b2bcf1c4b63623904d6f611351","src/game/tactics.mjs":"9446e86e728fe33e2a73a17f048a0214b5885b8dc90a292c6fa640204e0c1167","src/game/tempo.mjs":"427725a3a238100552fec6d34f45f36fde79b6dcf55191d0c3bf92cbbf29cd73","src/game/throw-coach.mjs":"c610df5bc16a1ac663f67b6babe632845454a31c68ecc5390b945ae402d1e579","src/game/throw-cycle.mjs":"23f5f75a247e4e1c319a30c9e428b0dd68a51044863eb62cc11aac57bb63b3fe","src/game/transfer.mjs":"462aa5dd24f1b41db0f327e16c73f1dca11e822299f7f77f99558cd93199f473","src/game/treble-bridges.mjs":"c19932c2af41dc14f85c9a76c5ed680816e2bd25ab9b49a47eba281667266e57","src/game/treble-table.mjs":"5a30778eb2f64407c7e621178c7995a59630418c5aa7b2f53657367faf44ed33","src/game/trophies.mjs":"87d4f097e838c04bfb7ba92ffc14a306352fe5c14dea013785dd828d00a787b1","src/game/visit-pace.mjs":"59b36cf99eaf48ac9abee67d1dec6a031266e7fe7b0c063c17efb5c7f6d9b32d","src/game/visitors.mjs":"8c455913866b445817ba5710791e26c8f9030427d4267732673c1cc57818f0d2","src/game/wire-call.mjs":"b3bcbc05042fd9280916d9f64055d7963645c88ec33b2192b1184054c264e782","src/main.mjs":"408d0f4d0edc8f6479d7df0d309a3d3b2c4bd5e06702adbaaf0e9f9237e6bf6c","src/pro-routes.mjs":"8eae5705c41ceaa0d674690b853c5234ef857e7ebceb6d4a650a0aff7726e988","src/render/anatomy.mjs":"ceac3c87821cea177b73b7ccb663e46889d7e10f16695e5c18a67eb2141e1206","src/render/atmosphere.mjs":"b31f685926681e949ea84c43bfba517fc45a02fe154a6d7136db2d56a3c241ef","src/render/backroom.mjs":"fcc021fcf82b95fa9ff7bd3a3ced21ce26477b62b04c7cc7d8dbad7b5c84696e","src/render/baize.mjs":"494624f8c86299c442118fda874740b498bd5d1a4ab57a91f4495543874ad48e","src/render/board-kit.mjs":"7d04b89687d0f8c41e7372b46308f56ebef628b7b486a0992adfba50806f4630","src/render/body-block.mjs":"c2fb0790b828e16c1f118423521a7e6d412372472b845c25365e228d5ba43d29","src/render/booth-action.mjs":"44d7cd562f531038a31132e4f1aee3664ebf6426eaaed8bb35d876165a66d6b2","src/render/booth-cast.mjs":"6406b3e26b063e4aff4a7ed91258822d56f162796a967c5fa35f9499d4ad31f4","src/render/booth-fits.mjs":"3765bb22b29124e7123c4ccbae98d70faf190d6aa42649b9f01d4cfec17876bb","src/render/booth-groom.mjs":"ab84339996739fff6533ec99024e5ad5ad83dc85ba66851036c228fc2add1486","src/render/booth-set.mjs":"b4780efbf2ff1af9a5fdaf61b20276ae7e1a79213b4322bc6d566e30520ae29b","src/render/booth.mjs":"c3dc3375f73e298d841859d783b31cb9706a1a2304aad2d6c8b658592cf0c845","src/render/changeover.mjs":"fc40f4341275f3ca558d2a6f70bff9975dd8713fed46a8d50b40d49b3cdb6427","src/render/collect.mjs":"7305fa4f07d370b4030e700100c36bd1fbe87e07a033e816e1291a4fb36d0998","src/render/dart-rig.mjs":"005033448b7b8c3edff99c77ffd6b63b75ffc2527ca8d29f0b6396debde927f8","src/render/decider.mjs":"f7a4574f64f3c3be3163aa015815b52e147759fbb677bd6483ec7bd50ac8089a","src/render/digits.mjs":"b25ffa48a58954115bac722f02cc1a9020c91703f49ff64f89ac8204bac24e5b","src/render/drape.mjs":"80822ab6889172feca40db43b520a02e46ce794b8ac6eb781689d508782185e4","src/render/entrances.mjs":"cd94715dc2ee6940d65d3c4d3170fc2901976e0091d2d8f5a02b30647423625e","src/render/face.mjs":"518f05504125d1ba4461420c0f98ae0a99c82f6acbdeb26b49b0349ddc57dda0","src/render/fit.mjs":"d2b03aacb8ccba2c2bfa7838cde8d5990224ec40c04b4b7f3b06d3adb6c25320","src/render/flight.mjs":"e2bc03ec9d2748dfcecb5784579ca8f74e02c54fe5ad33a26046ba8aad6bb045","src/render/form.mjs":"ca52d0dde0d92ae078ccec21965efd31d1e6b9db481dcdac3304bf423586818c","src/render/geometry.mjs":"0b35ee60b2a25d9371d596c4fcfa76d652e504ed318bb2320a32d7018341a83e","src/render/grip.mjs":"60c48c2affb1d78fe41703ed1940f90fb534be8236e81223150f5e774d779c95","src/render/groom.mjs":"7ac729110f5a7bf3251492b551561338f2457786b5fa35cfbea481701154be15","src/render/hand.mjs":"e78f01cab036dc88c1dc9f073e91294ef2205adcd8a8c10e302b803d526fb5a8","src/render/hold-view.mjs":"b276dc4c9ada45838b544d0530b6b10343b771876b67e672a3aeb650b5ad4dc8","src/render/home-ring.mjs":"8ee916fb4d6e43a91ec0a4a0f9f2c4c38900596e9e5511461134e0ca13f4d285","src/render/home-wall.mjs":"3ad95dbeb0a29fd1ba15462402a8d668de7cb152f599e3a3f515fa349fb7c44c","src/render/impact.mjs":"0c3b11add10f1e5405143adf1670034630a3cf664d015f258e68ed94582fe71f","src/render/jersey.mjs":"cfc8ee5c99397ff6add56430e37b04afb90ec00d5dfca55d85e2484f4c2a807b","src/render/keepsakes.mjs":"8b8260d56e4316581dc7fdefde4b25d8b78e70d45452103fb0433ece784e3f9c","src/render/kit-light.mjs":"4af16e2e390cd18701909742fc197d5f354b4186848ac3d10f8e33e187380492","src/render/kit.mjs":"855ae2e9597d8e8205bde459a6ac4caffbc712f24955bd06b0a4818ae45ad5f6","src/render/landing-lens.mjs":"dce10d0166c9cb433e9e1adc8ecf1ed8d4bd82e906e598270058e23fbef7b912","src/render/lane-flight.mjs":"eb4bad19b87ceb28622b7638da66a5505e29b89c7542e23794c51f52a3168a09","src/render/lie-camera.mjs":"db1fb3de068d564ac7701a6e7d1a54894b50db66283c4c882872d51f824d82b2","src/render/lighting.mjs":"c5de7a6be0f3e5ffcea8369665c5aa7ff84928ae47638e36a204a47559f58074","src/render/limbs.mjs":"edb8691347af4cfb31545d8c7670324658f8103105cfc7a844c0434d599634db","src/render/marker.mjs":"b812e0205486ea2690dc8e16a6592fe9f92633d02e7fb6c38341baef2e6a9a1a","src/render/mini-studio.mjs":"d5f21299f9dbf348eb529db8138b624a2ee8662f6b0aab2eb3d4b4b2787183ef","src/render/mounts.mjs":"0f98dd4c8f05fcab9256656e3bcf24fbf1b03c29e4b44d9af424f635c6417de3","src/render/number-ring.mjs":"5f97b3c7b188a175cfb86e084310b456c0e941089a62f1813102f724d8e5f45a","src/render/paint.mjs":"36a79c7944fc07cc47addf471beb201cdee0dbe28fe6e95f4bf51c206c72e294","src/render/pavilion.mjs":"60cbeb00c3e67a6ff64a9e845e3590af90034772461ec8fd387abee2be931c4d","src/render/persona.mjs":"3965fe7c84139b9dca097e28fa210af73467e1bb4abba06183395a2f4ce6a9e0","src/render/pinch.mjs":"aeafe675514fa7931efb3ff4dd51c356d9767ebf923d0c0e6725d58c7ffcc840","src/render/players.mjs":"ba42a5ab5e4027ede7bfbd39ffa99af52453087c2d2a29666046752a89963b7e","src/render/posture.mjs":"5ad4939521ffa58b1f8d0dc605cf856df9a58bf56cf403f885aade23d124f194","src/render/props.mjs":"076b8a646b578b7eaf265a1bf339052c96d46ea45d5aaad74891722a3b5178e4","src/render/quality.mjs":"9c913d3f9e8202f03157eace5de15704ee435831a432bb81a9d3292bc07bf3bb","src/render/reactions.mjs":"e811d536ae1526089ca5c5e1046cd1f23840db01d69dcbd34ba3af4ff25b147b","src/render/respect.mjs":"d1d610dc65166c2ace7e06b8ccb3772b70ad0b208b0be145bf1c170d1829714b","src/render/result-lens.mjs":"85ba4f5a4761632b89fde3c181cad35ba70411ea2319e6f5326998418fe9f61d","src/render/riff-hair.mjs":"2abeac824d08089e3610360c143f65ce7c460afeebf47837ef6883be006a7f30","src/render/rival-dart.mjs":"cdc50a79acc2aaade027fedb7e9feca71a98e9830d0f5556b6962d0c969b0a6b","src/render/runway.mjs":"8aefc551e74b6d7c9466b3eeb10d2c8cdd67046097cde798af5b4f7b0025a3cc","src/render/scans.mjs":"7b73689420241a50a617158c95447da2ef11a2a416558da523911da72850a046","src/render/showcase.mjs":"8aed56f5b0a593d0b1494769dbbe7fb7852545370547446fd42a9577f85536e6","src/render/souvenirs.mjs":"f90ebf1bae2db1981750360c62fb563637658ca66f5d920211e075f9bfdebf3e","src/render/stroke.mjs":"811080ef3442b1c663f8b4e752278cf5445f2f0e6b42f1fda00b37363530b066","src/render/suspension.mjs":"c707424bafe50ab3ff066517f035db062306175831ec28f6735109b3d2ff31c2","src/render/tailor.mjs":"3d3bfa1e08f20205a5e10e705733c304946d7383317f01a1d78855e4c48b10de","src/render/terrace.mjs":"dfd46a490643f717cd5198d757ab1d6ad12664f221732935aaf9d72149a4334b","src/render/textiles.mjs":"6441b183d6e18ca10baac6f1e9be70ae2b274cd16660c5804ce41c67c3af1c60","src/render/textures.mjs":"b7817909c6856e25ab7fa8573b376bae442060db4ce062297b4de887290d6419","src/render/trousers.mjs":"f28280745fd7ae99bce57487d24f6ce606391079fab3c86874b18af3dfac3918","src/render/walk-on.mjs":"33b8c51baba4e3876b9bbed7c3ddb18b31db899cdf7996942a1c45ffd97f75cb","src/ui/academy-entry.mjs":"76195b9caa8e932a91a32d8b7a40571723afdf652308fef954154073ea49327f","src/ui/academy.mjs":"be19e60514621e9de1a6c2c288905d14ca84ae24397c1c21b6cb2466f5743f01","src/ui/banter.mjs":"a4f4e21d4d1417246b48c6216c6175f20c9095b92fb4424c2d3ce827bffef34f","src/ui/board-card.mjs":"c7e5cebb9bf919e6dbfacd709946124a1f988bfbbe08f23b3f05d408d76b06ca","src/ui/bulletin.mjs":"d0f22d9e111c09656acb6082a56356e17c7c40e10142fa632696fafbbfc095e8","src/ui/cabinet.mjs":"9da6650708f3af265c3dd637151fc1c550d8074862bd5cfe51793309047132b8","src/ui/call-film.mjs":"19f36ac1caa06746ec2eba1a5d312ecbcd723156fecccc19de6319a51cbbfd80","src/ui/campaign.mjs":"be4de0dd5de54e267fdfa871b6a158e6eb7f0ede3f6dbfecd749170a5c93d5a3","src/ui/cast.mjs":"99c5d8220df3822701e7fd9c9b62868434f7e6ec5f8923cde78d7923eb712e54","src/ui/chalk-duel.mjs":"1414dbe699bbd147104ccbc2c34fe88f44c9db2db51bd7d4a3ec0922dad5d210","src/ui/chalker.mjs":"dad34c6df6b6b3b7a12b4d294b26b86169089e5ca257b11466cfd7c42d43ea39","src/ui/chalkpad.mjs":"00c088ea8321c33ddbeb90bd06940a8451e38eae246ae894b8a723b315367e14","src/ui/chase-phone.mjs":"237f2ae1ded7a978d215bc531a9518768b3785c09799abbfdd30226cf2f7eceb","src/ui/club.mjs":"686f2a5eee930c9a69de6749e2692bc6fc396237176222333b41ea32933c3b62","src/ui/coach-board.mjs":"f47e96dd57a92bef25e611afb609b194ce080c2c3af4ee9a18ee3c1511081555","src/ui/coach-room.mjs":"45ec9a6392a5044aaa606ec89976ea8ca04d83a2d5cae7426c7394944ad15c48","src/ui/collection.mjs":"39c0101ab133b3aaa9410417ba2c2544ef0cf8dd6404242f3f6c49088d821b53","src/ui/commentary.mjs":"c245461d2852ff97b046ce1e7b5863366d00ded0f567ffaf4aa2bbf16cb07e61","src/ui/cover-view.mjs":"3f01551fc3ae0945c4bd2f78e5fe14faa25536da224ecff3404e3a9b058bbc4c","src/ui/daily.mjs":"0e36b8b8c5c23943350ef1a627128e0dd49dd8c25319ca93b056465d5a9274d1","src/ui/diary.mjs":"b19c134f27d372c19ddce500cac6c12584560177fec3f5bacf04b535030bb844","src/ui/drill-desk.mjs":"a93ab69ccebe196503f9ef1101925996c4f2c3558c719f29a630fbcdd18d20d4","src/ui/drill-phone.mjs":"94241dc70103749637888c4c22a34bba73c01143720d44acdced72dae9d393ad","src/ui/events.mjs":"06016dc6982d7e1c0ae0c1b4142e0e93a50ae44626afcb124c2c2c0625253599","src/ui/festival.mjs":"ed4a17db452a93f31f5f2a319092afbfef70a7bc62abf84fc16f7e30a3e64034","src/ui/film-example.mjs":"74001cacaa110c205e3c20cdaa5dfc10645ea5ed4090ad72935992c64972edf3","src/ui/film-marks.mjs":"b8ab8fbb5ae7b97d44ac487814d02905196c2c57b46147439d1b460de020529d","src/ui/film-room.mjs":"6c96397255c3a2c7f8fd313cf0be5ba252250d67a98e54f9cc3f142881d017f8","src/ui/film-study.mjs":"1b6d8d24f7de24560a2d4f2b0712d5d84d49730c359d11fe335e57ac3b0057d1","src/ui/film.mjs":"03d5e75eb9de1bb97a15ccbbfb951b257a1e0120232d193026436c89bd2dd90d","src/ui/finish-class.mjs":"6d085947d4b4a07a193e6855fc5fa47f3fbee0685dca2017a9be04f4a30cb659","src/ui/first-visit.mjs":"a1ca42edbff28b16d8cb44baf1b2102633083559d3c2f7daa3ec683c99ec3e23","src/ui/footing.mjs":"20df51a578c79f4b073aece1ef2f3a4b38a3e15fcaa441290fef3b25b2cfef9e","src/ui/form-book.mjs":"b7508b6a0d81707e587ca2bcd21d0c72457756acdcae5b024e0403b52e043788","src/ui/foyer.mjs":"ade51701a69da568baa949506d2ccf7fed8342a429fc4d73ffa89fc47ff5e664","src/ui/gamepad.mjs":"c0372db4eeac9e26ee7ba07dde7a67990ad7433b2d4dbb3f54859b8636a69f17","src/ui/gear.mjs":"ebb323f2cd04136fe5d1bab0f911cbbfaa091c0ac5e8b38bfca4df5c5f115c08","src/ui/golden44.mjs":"c32462087598f3845a5f28258f2df807c48bcb61ced9a5e43d5800320e0ecf20","src/ui/group.mjs":"db56322a90e3c9adba8732f13cb2998e99dae0939f96b62fcb1c4c5180b73af3","src/ui/hold.mjs":"39d8eeeffa6735a54408bae80efe2b03300ea23c5ea3c102018be2053596e487","src/ui/home-board.mjs":"5a42783d52b5fb64fec46a71b1e8f837f0eb3dd10959980bdb2f913059359436","src/ui/home-spot.mjs":"9931332c21169449c923936282de5ad931a63cc534d04e1852f5fc865fe601d1","src/ui/input-desk.mjs":"85c26f25e09e09a6b964d28fea9fd079fb89f095e8f35bb71a053a992d128945","src/ui/interval.mjs":"ab89c970e4a9065fb525327c3a90bcaab1f268bdf35b91094b625cd0c7c1e015","src/ui/lesson-guide.mjs":"e683e95e9114b9988dedcea58be0d553af53e27582ee6f95bbd58f2d1c596ffb","src/ui/lie.mjs":"17c0587952ba2b20bef320c9e237b4261fc9120d2976b535b99b7916a33a5bd3","src/ui/locker.mjs":"559e9e826c934fc0232d2d2ac4ce614d4f851e83f5ea1737e6213ffa1a2c19a1","src/ui/matchroom.mjs":"200cc05601774d9ef0bfac1c11ec0860452b1c8af859197ad5ac131045a6a81f","src/ui/optic.mjs":"26a471226d16e03d565212118e2ee6afbc0f95a8588abce02a658100c7ededaa","src/ui/pad-nav.mjs":"addfb217f6219879e918a157bd71eb85db86b256bb0d440971ea1ba468105a3d","src/ui/pause.mjs":"1f4ff350023705059aae032dd9370bec8ffce3587f7f1e569cd2ab0c3d4beb65","src/ui/perfect.mjs":"f5094b56921b7c9ff23b1212e914cf7be3d3aab4a3012462980b8c87ad3b1a81","src/ui/play-miss.mjs":"07903fb9a62ea662f97c674068e77ee8049649c2dd9b76bf7f9ae80146160998","src/ui/portraits.mjs":"b9290a8e3a805094f331be51b72092a5a5ceba9818a2b017136436f6e8ac3134","src/ui/practice-phone.mjs":"3a0f0de3375b1116fbf20f34eca02a3380a7c58f0610923083ac65b095b49a41","src/ui/pub-modes.mjs":"1cc8ce7cb690ad593676bfef50816f5dc2e2e69f1b5e1f13ea927b7b03803cff","src/ui/range.mjs":"31e6f8272433525c2cee86cfdd620abd2bfca41c490b439b5017a2ab98442e0a","src/ui/real-oche.mjs":"a0a5738105f79ef63a80fb6f68ecae4f86944edfbd4fe8d493cbe1ca6fa5c7d8","src/ui/rehearsal.mjs":"ab4b23db94d6c2f4a4081227f92ddc534c08cb5628294fe429cdae70c611e4cd","src/ui/review.mjs":"5ea2ebcbfee304ea43ed3991b021d028c933f2210b1f019040b3b06640a0e980","src/ui/roster.mjs":"d775c080f80d79c62acba318751ce5ca0ff0a24e53a94bee93fc3c3e20ff3a24","src/ui/scorecard.mjs":"710224db4c92ab8d9a1bc19853f500181043ec1e3fd3b1aee4071ed406be8002","src/ui/scorer.mjs":"806e91f00f15ca13c64afc223a1260c3a379993fcc47552070cba627d1c23e64","src/ui/season.mjs":"f095271c73fc929e4b2c992bce93f89d5a47a21f5038e9b333f2ea37b94ee5c1","src/ui/sight.mjs":"bc981fd99ddd3cf868b09e4b40c7ee6297ba7baf2cddc3b3a96ba111f46a6220","src/ui/speaker.mjs":"b04a730a68510529696cfa56656593be71f1ba3d6a6e0b1eab92757103340431","src/ui/stage.mjs":"be2792a80592b6e56010fdc844c8bb08a4898ec4fede9fb03f361ce845cd786c","src/ui/stance.mjs":"5546fd58028563736a4202e9976d26e313daca8acedc2caff930bd057a7c0348","src/ui/throw-film.mjs":"5f87e847c410e4efae23a9660c12e2d94429786861d4efc116d3f133bc361d33","src/ui/transfer.mjs":"ea8ee2a5ea5aa5ddbb90208ebaa86e89b2ad4639c5dde771d3128ce99817b157","src/ui/treble-table.mjs":"57b559b553a484998cccde8254615b045ae3f8c840227330b72a6fc37190baea","src/ui/trev-portrait.mjs":"3f27a1fdcae4196bd9ac822eb550c46485f0c1559b8b3b2a2ff9612005210f1b","src/ui/trophies.mjs":"70f1ce866f42cf134b0c2b339d93e0cfeb6c773dacceb55ed6f0e94f49ad147e","src/ui/twenty.mjs":"babcb4b4595eb4e1be01279c812e414f8144f1b44ff698232bd3fb10f1745499","src/ui/venues.mjs":"7351a43b885f0901ff363e7e5b3c20836af4697d8180bc95f467b13027c0dd4e","src/ui/view-tip.mjs":"cbed9e9d83911e7ed119e583aaf1820bf107846973b5cc96c904c56c9f040bc6","src/ui/visit-lens.mjs":"d8a85515dee7ff77a8291bbe667824885b448f46aeed2662215fb6b3745444a6","src/ui/visit.mjs":"6d7c292131ab4e5438306fbd75b8bcb06d386a8e751dc6054f5526d0661fde7d","src/ui/wire-call.mjs":"365a84001420a0f244e6df0a81352fcc095d1aaf7a0197b1af8a5eb75e5d83f6","vendor/three/three.module.min.mjs":"3e690ac7d180b0aadf0891bea39eec643e29e2d3e75c99b18689518665f69ba6"};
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
  `./assets/drill-phone.css?${CACHE_TAG}`,
  `./assets/checks.css?${CACHE_TAG}`,
  `./src/game/physical.mjs?${CACHE_TAG}`,
  `./src/game/transfer.mjs?${CACHE_TAG}`,
  `./src/ui/transfer.mjs?${CACHE_TAG}`,
  `./src/game/houses.mjs?${CACHE_TAG}`,
  `./src/game/range.mjs?${CACHE_TAG}`,
  `./src/game/tempo.mjs?${CACHE_TAG}`,
  `./src/game/nearest.mjs?${CACHE_TAG}`,
  `./src/game/chase.mjs?${CACHE_TAG}`,
  `./src/game/throw-coach.mjs?${CACHE_TAG}`,
  `./src/game/coach-tape.mjs?${CACHE_TAG}`,
  `./src/game/board-routines.mjs?${CACHE_TAG}`,
  `./src/game/board-tracker.mjs?${CACHE_TAG}`,
  `./src/game/closing-beds.mjs?${CACHE_TAG}`,
  `./src/game/board-handoff.mjs?${CACHE_TAG}`,
  `./src/game/match-routine.mjs?${CACHE_TAG}`,
  `./src/game/board-advice.mjs?${CACHE_TAG}`,
  `./src/game/film-geometry.mjs?${CACHE_TAG}`,
  `./src/game/coach-routines.mjs?${CACHE_TAG}`,
  `./src/ui/chase-phone.mjs?${CACHE_TAG}`,
  `./src/ui/coach-room.mjs?${CACHE_TAG}`,
  `./src/ui/film-room.mjs?${CACHE_TAG}`,
  `./src/ui/film-example.mjs?${CACHE_TAG}`,
  './assets/coaching/three-throws.mp4',
  `./src/ui/throw-film.mjs?${CACHE_TAG}`,
  `./src/ui/film-marks.mjs?${CACHE_TAG}`,
  `./src/ui/board-card.mjs?${CACHE_TAG}`,
  `./src/ui/coach-board.mjs?${CACHE_TAG}`,
  `./src/ui/range.mjs?${CACHE_TAG}`,
  `./src/game/home-save.mjs?${CACHE_TAG}`,
  `./src/game/drill-book.mjs?${CACHE_TAG}`,
  `./src/game/drill-checkout.mjs?${CACHE_TAG}`,
  `./src/game/drill-clock.mjs?${CACHE_TAG}`,
  `./src/game/drill-courses.mjs?${CACHE_TAG}`,
  `./src/game/drill-doubles.mjs?${CACHE_TAG}`,
  `./src/game/drill-events.mjs?${CACHE_TAG}`,
  `./src/game/drill-finish.mjs?${CACHE_TAG}`,
  `./src/game/drill-grid.mjs?${CACHE_TAG}`,
  `./src/game/drill-library.mjs?${CACHE_TAG}`,
  `./src/game/drill-metrics.mjs?${CACHE_TAG}`,
  `./src/game/drill-partner.mjs?${CACHE_TAG}`,
  `./src/game/drill-routes.mjs?${CACHE_TAG}`,
  `./src/game/drill-save.mjs?${CACHE_TAG}`,
  `./src/game/drill-scoring.mjs?${CACHE_TAG}`,
  `./src/game/drill-session.mjs?${CACHE_TAG}`,
  `./src/game/free-throw.mjs?${CACHE_TAG}`,
  `./src/game/home-bot.mjs?${CACHE_TAG}`,
  `./src/game/home-mark.mjs?${CACHE_TAG}`,
  `./src/game/black-white.mjs?${CACHE_TAG}`,
  `./src/ui/home-board.mjs?${CACHE_TAG}`,
  `./src/ui/practice-phone.mjs?${CACHE_TAG}`,
  `./src/ui/drill-desk.mjs?${CACHE_TAG}`,
  `./src/ui/drill-phone.mjs?${CACHE_TAG}`,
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
  `./assets/hold.css?${CACHE_TAG}`,
  `./assets/coach.css?${CACHE_TAG}`,
  `./assets/film-room.css?${CACHE_TAG}`,
  `./src/game/hold.mjs?${CACHE_TAG}`,
  `./src/ui/hold.mjs?${CACHE_TAG}`,
  `./src/render/hold-view.mjs?${CACHE_TAG}`,
  `./assets/gear.css?${CACHE_TAG}`,
  `./src/render/kit-light.mjs?${CACHE_TAG}`,
  `./src/ui/gear.mjs?${CACHE_TAG}`,
  `./assets/route-book.css?${CACHE_TAG}`,
  `./assets/finish-class.css?${CACHE_TAG}`,
  `./src/ui/finish-class.mjs?${CACHE_TAG}`,
  `./src/game/rim-lessons.mjs?${CACHE_TAG}`,
  `./src/game/treble-bridges.mjs?${CACHE_TAG}`,
  `./src/game/finish-progress.mjs?${CACHE_TAG}`,
  `./src/game/rim-rounds.mjs?${CACHE_TAG}`,
  `./src/game/finish-course.mjs?${CACHE_TAG}`,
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
  ...['game/academy','game/actions','ui/academy','ui/stage','ui/sight','game/lessons','ui/lesson-guide','ui/rehearsal','render/players','render/lane-flight','render/pavilion','render/marker','render/decider','render/changeover','render/collect','render/respect','render/baize','render/fit','render/body-block','render/drape','render/tailor','render/textiles','render/trousers','render/posture','render/walk-on','render/runway','render/anatomy','render/digits','render/form','render/face','render/scans','render/paint','render/persona','render/groom','render/limbs','render/hand','render/grip','render/pinch','render/flight','render/stroke','render/jersey','render/keepsakes','render/suspension','render/atmosphere','render/terrace','render/backroom','render/kit','render/mounts','render/props','render/souvenirs','render/entrances','render/reactions'].map(k=>`./src/${k}.mjs?${CACHE_TAG}`),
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
